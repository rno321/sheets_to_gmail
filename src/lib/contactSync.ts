// src/lib/contactSync.ts
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { getConfig, ContactFieldMapping } from './configManager'; // Assuming configManager provides mappings
import { logger } from './logger'; // Assuming a logger utility

// Define the structure for the status of a single sync cycle
export interface SyncStatus {
  lastSyncTimestamp: string | null;
  contactsProcessed: number;
  errorsEncountered: number;
}

// Define the structure for the result of a sync cycle
export interface SyncCycleResult extends SyncStatus {
  status: 'success' | 'partial_success' | 'error' | 'no_action';
  details: string; // A summary message of the sync cycle
}

// Placeholder for the actual contact data structure from the sheet
interface SheetContact {
  rowNumber: number; // To identify the row for logging or error reporting
  name?: string;
  email?: string; // Assuming email is a primary identifier
  phone?: string;
  // Add other fields as per expected sheet structure and mappings
  [key: string]: any; // Allow other dynamic fields
}

// Placeholder for Google People API contact structure (simplified)
interface GooglePerson {
  resourceName?: string;
  etag?: string;
  names?: { displayName: string }[]; // Corrected: Array of name objects
  emailAddresses?: { value: string; primary?: boolean; type?: string }[]; // Corrected: Array of email objects
  phoneNumbers?: { value: string; type?: string; canonicalForm?: string }[]; // Corrected: Array of phone objects
  // Add other People API fields as needed
}

/**
 * Fetches data from the configured Google Sheet.
 */
async function fetchSheetData(auth: OAuth2Client): Promise<SheetContact[]> {
  logger.info('Fetching sheet data...');
  const config = await getConfig();
  if (!config.googleSheetId || !config.googleSheetRange) {
    logger.error('Google Sheet ID or Range not configured.');
    throw new Error('Google Sheet ID or Range not configured.');
  }

  const sheets = google.sheets({ version: 'v4', auth });
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: config.googleSheetId,
      range: config.googleSheetRange,
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      logger.info('No data found in the sheet.');
      return [];
    }

    // Assuming the first row is headers
    const headers = rows[0].map(header => String(header).trim());
    const contacts: SheetContact[] = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const contact: SheetContact = { rowNumber: i + 1 }; // +1 for 1-based indexing, +1 for header row
      headers.forEach((header, index) => {
        // Try to find a direct mapping or use header as key
        const mapping = config.contactFieldMappings?.find(m => m.sheetColumn === header);
        if (mapping) {
          // Use a known property if possible (e.g., 'name', 'email', 'phone')
          // This part is more for direct properties on SheetContact if defined
          // For dynamic properties, `contact[header] = row[index]` is more general
          if (header.toLowerCase().includes('name')) contact.name = String(row[index]);
          else if (header.toLowerCase().includes('email')) contact.email = String(row[index]);
          else if (header.toLowerCase().includes('phone')) contact.phone = String(row[index]);
          else contact[mapping.sheetColumn] = String(row[index]); // Store by sheet column name
        } else {
          // If no specific mapping, store by header name for generic access
          contact[header] = String(row[index]);
        }
      });
      contacts.push(contact);
    }
    logger.info(`Fetched ${contacts.length} contacts from sheet.`);
    return contacts;
  } catch (error: any) {
    logger.error('Error fetching sheet data:', error);
    throw new Error(`Failed to fetch sheet data: ${error.message}`);
  }
}

/**
 * Transforms a sheet contact into the Google People API format.
 */
function mapSheetContactToGooglePerson(
  sheetContact: SheetContact,
  mappings: ContactFieldMapping[],
  existingPerson?: GooglePerson
): GooglePerson {
  const person: GooglePerson = existingPerson ? { ...existingPerson } : {};
  if (existingPerson?.etag) {
    person.etag = existingPerson.etag;
  }

  mappings.forEach(mapping => {
    const sheetValue = sheetContact[mapping.sheetColumn];
    if (sheetValue === undefined || sheetValue === null || String(sheetValue).trim() === '') {
      // If sheet value is empty, and we are updating, we might want to clear the field.
      // For simplicity now, we only set if value exists.
      // Clearing fields requires specific handling in Google People API (e.g. fieldMasks or sending nulls)
      return;
    }

    // This is a simplified mapper. Google People API has complex structures.
    // A more robust solution would use a library or more detailed mapping logic.
    switch (mapping.googleField) {
      case 'names.displayName':
        person.names = [{ displayName: String(sheetValue) }];
        break;
      case 'emailAddresses.value':
        // Assuming the first email is primary. More complex logic needed for multiple emails.
        person.emailAddresses = [{ value: String(sheetValue) }];
        break;
      case 'phoneNumbers.value':
        // Assuming the first phone is primary.
        person.phoneNumbers = [{ value: String(sheetValue) }];
        break;
      // Add more cases for other common fields like addresses, organizations, etc.
      // Example for a custom field (not standard in GooglePerson interface here, but shows concept)
      // case 'userDefined.myCustomField.value':
      //   person.userDefined = person.userDefined || [];
      //   const existingCustomField = person.userDefined.find(f => f.key === 'myCustomField');
      //   if (existingCustomField) {
      //     existingCustomField.value = String(sheetValue);
      //   } else {
      //     person.userDefined.push({ key: 'myCustomField', value: String(sheetValue) });
      //   }
      //   break;
      default:
        logger.warn(`Unsupported Google field in mapping: ${mapping.googleField} for sheet column ${mapping.sheetColumn}`);
        // For truly dynamic fields, one might try to set person[mapping.googleField] = sheetValue,
        // but this is risky without knowing the People API structure for that field.
        break;
    }
  });

  // Ensure essential fields are present if creating a new contact
  if (!existingPerson) {
    if (!person.names || person.names.length === 0 || !person.names[0]?.displayName) { // Added ?. for displayName
      // Attempt to use email as name if name is missing
      const emailName = person.emailAddresses?.[0]?.value?.split('@')[0];
      if (emailName) {
        person.names = [{ displayName: emailName }];
      } else if (sheetContact.name) { // Fallback to original sheetContact.name if mapping failed
         person.names = [{ displayName: sheetContact.name }];
      }
      // If still no name, the API might reject it.
    }
  }

  return person;
}

/**
 * Searches for an existing contact in Google Contacts.
 */
async function findExistingContact(
  people: any, // google.people('v1').people - should be google.people_v1.People
  email: string
): Promise<GooglePerson | null> {
  logger.info(`Searching for contact with email: ${email}`);
  if (!email) return null;

  try {
    // Using searchContacts is generally better for finding by email across all contacts.
    // `people.connections.list` is for contacts the user has explicitly saved.
    // Requires `personFields: 'names,emailAddresses,phoneNumbers,metadata'` to get etag and resourceName
    const response = await people.people.searchContacts({
      query: email,
      readMask: 'names,emailAddresses,phoneNumbers,metadata', // metadata includes etags and resourceNames
      pageSize: 1, // We only expect one match for a unique email
    });

    if (response.data.results && response.data.results.length > 0) {
      const personWrapper = response.data.results[0];
      if (personWrapper.person) {
        // Ensure the found contact actually has the email we searched for,
        // as search can be broad.
        const foundEmail = personWrapper.person.emailAddresses?.find((e: { value?: string | null }) => e.value === email);
        if (foundEmail) {
          logger.info(`Found existing contact for ${email}: ${personWrapper.person.resourceName}`);
          return personWrapper.person as GooglePerson; // Cast, assuming structure matches
        }
      }
    }
    logger.info(`No existing contact found for ${email}`);
    return null;
  } catch (error: any) {
    logger.error(`Error searching for contact ${email}:`, error.response?.data || error.message);
    // Don't throw, just return null, sync can continue with other contacts
    return null;
  }
}

/**
 * Creates a new contact using Google People API.
 */
async function createGoogleContact(
  people: any, // google.people_v1.People
  contactData: GooglePerson
): Promise<GooglePerson> {
  logger.info('Creating new contact:', contactData.names?.[0]?.displayName || contactData.emailAddresses?.[0]?.value);
  try {
    const response = await people.people.createContact({
      requestBody: contactData,
    });
    logger.info(`Successfully created contact: ${response.data.resourceName}`);
    return response.data as GooglePerson;
  } catch (error: any) {
    logger.error(`Error creating contact for ${contactData.names?.[0]?.displayName}:`, error.response?.data || error.message);
    throw new Error(`Failed to create contact: ${error.message}`);
  }
}

/**
 * Updates an existing contact using Google People API.
 */
async function updateGoogleContact(
  people: any, // google.people_v1.People
  resourceName: string,
  etag: string, // etag is crucial for updates to prevent race conditions
  contactData: GooglePerson
): Promise<GooglePerson> {
  logger.info(`Updating contact: ${contactData.names?.[0]?.displayName || contactData.emailAddresses?.[0]?.value}, Resource: ${resourceName}`);

  // Determine which fields to update. This is crucial.
  // People API requires a field mask (`updatePersonFields`).
  // We should only include fields that are present in `contactData` and have changed.
  const updatePersonFields: string[] = [];
  if (contactData.names) updatePersonFields.push('names');
  if (contactData.emailAddresses) updatePersonFields.push('emailAddresses');
  if (contactData.phoneNumbers) updatePersonFields.push('phoneNumbers');
  // Add other fields from your `GooglePerson` interface that you intend to update
  // e.g., if (contactData.addresses) updatePersonFields.push('addresses');
  // if (contactData.organizations) updatePersonFields.push('organizations');

  if (updatePersonFields.length === 0) {
    logger.info(`No fields to update for contact ${resourceName}. Skipping.`);
    return contactData; // Or the original existing contact if no changes
  }
  
  // The contactData for update should include the etag.
  const requestBody = { ...contactData, etag };


  try {
    const response = await people.people.updateContact({
      resourceName: resourceName,
      updatePersonFields: updatePersonFields.join(','),
      requestBody: requestBody,
      // etag can also be passed here, but it's often included in requestBody.
      // The API behavior can be finicky; check docs if issues arise.
    });
    logger.info(`Successfully updated contact: ${response.data.resourceName}`);
    return response.data as GooglePerson;
  } catch (error: any) {
    logger.error(`Error updating contact ${resourceName}:`, error.response?.data || error.message);
    // Check for specific errors, e.g., etag mismatch (400 or 412 Precondition Failed)
    if (error.response?.data?.error?.message.toLowerCase().includes('etag')) {
        logger.warn(`Etag mismatch for contact ${resourceName}. Data may be stale. Consider re-fetching and retrying.`);
    }
    throw new Error(`Failed to update contact ${resourceName}: ${error.message}`);
  }
}

// Define a more specific type for authContext if possible, e.g., from NextAuth session
export interface AuthContext {
  accessToken?: string | null;
  // refreshToken?: string | null; // If long-lived access is needed
  // userId?: string | null; // For logging or user-specific config
}


export async function performSyncCycle(authContext: AuthContext | null): Promise<SyncCycleResult> {
  const timestamp = new Date().toISOString();
  let contactsProcessed = 0;
  let errorsEncountered = 0;
  let overallStatus: SyncCycleResult['status'] = 'no_action';
  let detailsMessage = 'Sync cycle initiated.';

  try {
    logger.info('Starting contact sync cycle...');
    const config = await getConfig(); // Fetches sheetId, range, mappings
    if (!config.googleSheetId || !config.googleSheetRange || !config.contactFieldMappings || config.contactFieldMappings.length === 0) {
      logger.error('Sync configuration is incomplete (Sheet ID, Range, or Mappings missing). Halting sync cycle.');
      return {
        status: 'error',
        lastSyncTimestamp: timestamp, // Use interface field name
        contactsProcessed,
        errorsEncountered: ++errorsEncountered,
        details: 'Sync configuration incomplete (Sheet ID, Range, or Mappings missing).',
      };
    }
    
    if (!authContext || !authContext.accessToken) {
        logger.error('Authentication context or access token not available. Halting sync cycle.');
        return {
            status: 'error',
            lastSyncTimestamp: timestamp,
            contactsProcessed,
            errorsEncountered: ++errorsEncountered,
            details: 'Authentication context or access token not available.',
        };
    }

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: authContext.accessToken });
    // TODO: Consider refresh token logic if access tokens are short-lived and you have refresh tokens.
    // This typically involves listening for 'tokens' event on oauth2Client or handling API errors indicating token expiry.

    const people = google.people({ version: 'v1', auth: oauth2Client });

    const sheetContacts = await fetchSheetData(oauth2Client); // fetchSheetData now uses getConfig internally

    if (sheetContacts.length === 0) {
      detailsMessage = 'No contacts found in the sheet to process.';
      overallStatus = 'no_action';
    } else {
      detailsMessage = `Processing ${sheetContacts.length} contacts from sheet.`;
      overallStatus = 'success'; // Assume success unless errors occur
    }

    for (const sheetContact of sheetContacts) {
      try {
        // Determine the primary identifier for matching (e.g., email)
        // This should ideally be configurable. For now, assume 'email' is a key in sheetContact.
        const primaryIdentifierField = config.contactFieldMappings.find(m => m.isIdentifier)?.sheetColumn || 'email';
        const identifierValue = sheetContact[primaryIdentifierField] as string | undefined;

        if (!identifierValue) {
          logger.warn(`Skipping contact at row ${sheetContact.rowNumber}: Primary identifier ('${primaryIdentifierField}') is missing or empty.`);
          errorsEncountered++;
          if (overallStatus !== 'error') overallStatus = 'partial_success';
          continue;
        }

        const existingContact = await findExistingContact(people, identifierValue);
        // Pass all mappings from config
        const googlePersonData = mapSheetContactToGooglePerson(sheetContact, config.contactFieldMappings, existingContact || undefined);

        if (!googlePersonData.names || googlePersonData.names.length === 0 || !googlePersonData.names[0]?.displayName) { // Added ?. for displayName
            logger.warn(`Skipping contact ${identifierValue} at row ${sheetContact.rowNumber}: Mapped data is missing a name, which is often required.`);
            errorsEncountered++;
            if (overallStatus !== 'error') overallStatus = 'partial_success';
            continue;
        }


        if (existingContact?.resourceName) {
          if (existingContact.etag) {
            // Ensure contactData for update includes the resourceName for clarity, though API uses path param
            const updateData = { ...googlePersonData, resourceName: existingContact.resourceName };
            await updateGoogleContact(people, existingContact.resourceName, existingContact.etag, updateData);
            logger.info(`Contact updated: ${identifierValue}`);
          } else {
            logger.warn(`Skipping update for ${identifierValue}: existing contact found but missing etag. This should not happen if readMask includes metadata.`);
            errorsEncountered++;
            if (overallStatus !== 'error') overallStatus = 'partial_success';
          }
        } else {
          await createGoogleContact(people, googlePersonData);
          logger.info(`Contact created: ${identifierValue}`);
        }
        contactsProcessed++;
      } catch (contactError: any) {
        logger.error(`Error processing contact ${sheetContact[config.contactFieldMappings.find(m => m.isIdentifier)?.sheetColumn || 'email'] || `at row ${sheetContact.rowNumber}`}:`, contactError.message);
        errorsEncountered++;
        overallStatus = 'error';
      }
    }
    
    if (errorsEncountered > 0 && contactsProcessed > 0 && overallStatus !== 'error') {
        overallStatus = 'partial_success';
    } else if (errorsEncountered > 0 && contactsProcessed === 0 && sheetContacts.length > 0) { // If there were contacts but all failed
        overallStatus = 'error';
    }


    logger.info(`Contact sync cycle finished. Processed: ${contactsProcessed}, Errors: ${errorsEncountered}`);
    if (overallStatus === 'success' && contactsProcessed === 0 && sheetContacts.length > 0) {
        // This case means contacts were in sheet, but maybe all skipped due to missing identifiers or other pre-flight checks
        detailsMessage = `Sync cycle completed. No contacts were eligible for processing. Processed: ${contactsProcessed}, Errors: ${errorsEncountered}.`;
    } else {
        detailsMessage = `Sync cycle completed. Processed: ${contactsProcessed}, Errors: ${errorsEncountered}.`;
    }


  } catch (error: any) {
    logger.error('Critical error during contact sync cycle:', error.message);
    errorsEncountered++; // This might double count if error came from contact processing loop and was rethrown
    overallStatus = 'error';
    detailsMessage = `Critical error during sync cycle: ${error.message || 'Unknown error'}`;
  }

  return {
    status: overallStatus,
    lastSyncTimestamp: timestamp, // Use interface field name
    contactsProcessed,
    errorsEncountered,
    details: detailsMessage,
  };
}