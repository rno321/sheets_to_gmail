// src/lib/configManager.ts

// Define the structure for contact field mappings
export interface ContactFieldMapping {
  sheetColumn: string; // Header name or A1 notation column letter from the sheet
  googleField: string; // Path to the Google People API field (e.g., 'names[0].displayName', 'emailAddresses[0].value')
  isIdentifier?: boolean; // Optional: Marks this field as a primary key for matching
}

// Define the structure for the application configuration
export interface AppConfig {
  googleClientId?: string;
  googleClientSecret?: string;
  googleSheetId?: string;
  googleSheetRange?: string; // e.g., 'Sheet1!A:E' or 'My Contacts!A2:F'
  contactFieldMappings?: ContactFieldMapping[];
  syncPollingIntervalMinutes?: number; // Interval in minutes for the sync workflow
  // Add other configuration parameters as needed
}

// Placeholder for where config might be stored (e.g., environment variables, a JSON file, database)
// For this example, we'll use hardcoded defaults but ideally this would be dynamic.
const defaultConfig: AppConfig = {
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  googleSheetId: process.env.GOOGLE_SHEET_ID, // Example: 'your_sheet_id_here'
  googleSheetRange: 'Sheet1!A:Z', // Default to read columns A to Z from Sheet1
  contactFieldMappings: [
    { sheetColumn: 'Full Name', googleField: 'names[0].displayName' },
    { sheetColumn: 'Email Address', googleField: 'emailAddresses[0].value', isIdentifier: true },
    { sheetColumn: 'Phone Number', googleField: 'phoneNumbers[0].value' },
    // Add more default mappings as sensible defaults
  ],
  syncPollingIntervalMinutes: 15, // Default to 15 minutes
};

/**
 * Retrieves the application configuration.
 * In a real application, this might read from environment variables,
 * a configuration file, or a database.
 */
export async function getConfig(): Promise<AppConfig> {
  // For now, return a default/mock configuration.
  // TODO: Implement actual configuration loading logic.
  // This could involve merging environment variables with defaults.
  const config = {
    ...defaultConfig,
    // Override with environment variables if they exist
    googleClientId: process.env.GOOGLE_CLIENT_ID || defaultConfig.googleClientId,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || defaultConfig.googleClientSecret,
    googleSheetId: process.env.GOOGLE_SHEET_ID || defaultConfig.googleSheetId,
    googleSheetRange: process.env.GOOGLE_SHEET_RANGE || defaultConfig.googleSheetRange,
    syncPollingIntervalMinutes: process.env.SYNC_POLLING_INTERVAL_MINUTES
      ? parseInt(process.env.SYNC_POLLING_INTERVAL_MINUTES, 10)
      : defaultConfig.syncPollingIntervalMinutes,
    // contactFieldMappings might be more complex to override via simple env vars,
    // often loaded from a JSON string in env or a separate config file.
  };

  if (process.env.CONTACT_FIELD_MAPPINGS_JSON) {
    try {
      config.contactFieldMappings = JSON.parse(process.env.CONTACT_FIELD_MAPPINGS_JSON);
    } catch (error) {
      console.error("Error parsing CONTACT_FIELD_MAPPINGS_JSON:", error);
      // Keep default mappings if JSON parsing fails
    }
  }
  
  return config;
}

/**
 * Saves or updates parts of the application configuration.
 * Note: This is a placeholder. Actual implementation depends on config storage.
 */
export async function saveConfig(newConfig: Partial<AppConfig>): Promise<{ success: boolean; message: string }> {
  // TODO: Implement logic to save configuration changes.
  // This is highly dependent on where/how config is stored.
  // For environment variables, this function wouldn't typically update them directly at runtime.
  // If using a config file or database, this would write to it.
  console.warn('saveConfig is a placeholder and does not persist changes in this example.');
  // Simulate updating in-memory for demonstration if needed, but be clear it's not persistent.
  Object.assign(defaultConfig, newConfig); // Example: updates the in-memory default
  return { success: true, message: 'Configuration updated (in-memory placeholder).' };
}