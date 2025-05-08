# Feature Overview Specification: Backend Contact Sync Workflow

**Version:** 1.0
**Date:** 2025-05-08
**Author:** Roo (Spec Writer AI)

## 1. Introduction

This document outlines the feature overview specification for the "Backend Contact Sync Workflow". This feature involves a backend process that monitors a specified Google Sheet for new or updated contact entries. When a change is detected, the system extracts the relevant contact details and uses the Google People API to add or update this contact in the user's Gmail contacts. The process will handle authentication with Google services securely, manage API rate limits, and provide logging for its operations. It will be implemented in TypeScript within a Next.js backend environment.

This specification is based on the project blueprint ([`MyProject_Blueprint.md`](../../MyProject_Blueprint.md)) and the relevant research summary ([`research/05_final_report/01_executive_summary.md`](../../research/05_final_report/01_executive_summary.md)).

## 2. User Stories

- **US1:** As a user, I want new contacts added to a specific Google Sheet to be automatically synced to my Gmail contacts so that I don't have to manually enter them.
- **US2:** As a system administrator, I want the sync process to securely authenticate with Google services so that user data is protected.
- **US3:** As a system administrator, I want the sync process to handle API rate limits gracefully so that the service remains stable and avoids being blocked.
- **US4:** As a system administrator, I want the sync process to log its operations and any errors encountered so that I can monitor its health and troubleshoot issues.
- **US5:** As a developer/user, I want the backend workflow to be able to be activated or deactivated (potentially via an API call from the frontend dashboard) so that users can control the sync process.

## 3. Acceptance Criteria

- **AC1:** When a new row with contact information (e.g., Name, Email, Phone) is added to the designated Google Sheet, a corresponding contact is created in the authenticated user's Gmail contacts within a configurable timeframe (e.g., 5 minutes for polling, near real-time if webhooks are implemented later).
- **AC2:** If a contact with a matching identifier (e.g., email address) already exists in Gmail contacts, its information is updated with the data from the Google Sheet.
- **AC3:** The system uses OAuth 2.0 for authenticating with Google Sheets API and Google People API, ensuring secure management of access and refresh tokens for background processing, leveraging `NextAuth.js`.
- **AC4:** The system correctly parses contact details from the configured columns in the Google Sheet, mapping them to the appropriate fields in the Google People API.
- **AC5:** The system implements strategies (e.g., exponential backoff, respecting `Retry-After` headers) to manage Google API rate limits and retries failed API calls up to a configurable number of times.
- **AC6:** All sync operations, successful or failed, are logged with sufficient detail (timestamp, status, relevant identifiers, error message if any).
- **AC7:** The backend provides an API endpoint or internal mechanism to check the status of the sync workflow (e.g., active, inactive, last sync time, error count), which can be consumed by the frontend dashboard.
- **AC8:** The backend workflow can be programmatically activated and deactivated via an API endpoint or internal mechanism.
- **AC9:** Data validation is performed on the sheet data before attempting to sync to Google Contacts. Invalid or incomplete critical data entries (e.g., missing email for a new contact) are logged and skipped.
- **AC10:** The contact creation/update process is idempotent; re-processing the same sheet entry multiple times does not result in duplicate contacts or unintended multiple updates.

## 4. Requirements

### 4.1. Functional Requirements

- **FR1:** Monitor a specified Google Sheet (identified by Sheet ID and tab name/range) for new or updated contact entries.
- **FR2:** Extract contact data (e.g., name, email addresses, phone numbers, addresses) from designated columns in the sheet as per configuration.
- **FR3:** Authenticate with Google Sheets API using OAuth 2.0 to read data.
- **FR4:** Authenticate with Google People API using OAuth 2.0 to create or update contacts.
- **FR5:** Map extracted sheet data to Google People API contact resource fields based on a configurable mapping.
- **FR6:** Implement logic to differentiate between new contacts (requiring creation) and existing contacts (requiring update). A unique identifier (e.g., primary email) from the sheet will be used for matching against existing Google Contacts.
- **FR7:** Handle API errors robustly, including authentication failures, permission issues, rate limits, and invalid requests, providing clear logs.
- **FR8:** Implement retry mechanisms with exponential backoff for transient API errors encountered during communication with Google services.
- **FR9:** Log all significant events: workflow start/stop, sheet polling, contacts processed (created/updated), errors encountered, and changes in workflow state (active/inactive).
- **FR10:** Provide a secure mechanism (e.g., API endpoints) for the workflow to be enabled or disabled by an authorized entity (e.g., the frontend dashboard).
- **FR11:** Securely manage and automatically refresh OAuth tokens (access and refresh tokens) for long-running background sync processes, utilizing `NextAuth.js` capabilities.
- **FR12:** Support configuration of the target Google Sheet ID, specific sheet tab/range, and column mappings for contact fields (e.g., via environment variables or a configuration file).

### 4.2. Non-Functional Requirements

- **NFR1: Security:**
    - All API keys, OAuth tokens, and sensitive data must be handled securely, following industry best practices for encryption at rest and in transit.
    - Communication with Google APIs must use HTTPS.
    - Adhere to Google's requirements for applications using sensitive scopes, including planning for app verification.
- **NFR2: Reliability:**
    - The sync process should be robust and designed to recover from temporary failures (e.g., network issues, transient API errors).
    - Aim for high availability of the sync service when active.
- **NFR3: Performance:**
    - For polling-based change detection, sync operations should detect and process changes within a configurable interval (e.g., every 5-15 minutes).
    - API calls to Google services should be optimized (e.g., using field masks, considering batch operations if applicable and beneficial for future scaling).
- **NFR4: Scalability:**
    - The system should be able to handle a reasonable volume of contact updates from the sheet without significant degradation in performance. (Initial target: TBD, e.g., up to 100s of updates per hour).
- **NFR5: Maintainability:**
    - Code must be written in TypeScript, be well-structured, documented, and follow Next.js and general software engineering best practices.
    - Configuration should be externalized.
- **NFR6: Error Handling:**
    - Comprehensive error handling for API interactions, data parsing, and internal logic.
    - Errors should be logged with sufficient detail for diagnosis.
- **NFR7: Configurability:**
    - Key parameters such as Google Sheet ID, data range, column mappings, polling interval, and API retry limits should be easily configurable.
- **NFR8: Resource Management:**
    - Efficiently use Google API quotas to avoid exceeding limits. Implement strategies like conditional requests (e.g., using etags for People API updates) where appropriate.

## 5. Scope

### 5.1. In Scope

- Backend workflow logic for monitoring a single, pre-configured Google Sheet for contact data.
- Extraction of contact data from specified columns within the sheet.
- Secure authentication with Google Sheets and Google People APIs using OAuth 2.0, managed via `NextAuth.js`.
- Creation of new contacts in the authenticated user's Gmail contacts.
- Updating of existing contacts in Gmail based on a unique identifier (e.g., email address).
- Robust error handling, including retries with exponential backoff for API calls.
- Comprehensive logging of sync operations, errors, and state changes.
- Secure management and refreshing of OAuth tokens for continuous background processing.
- Implementation in TypeScript within a Next.js backend environment.
- An internal mechanism or API endpoints to enable/disable the workflow and query its status, intended for use by the (separate) frontend dashboard.
- Handling of common contact fields (e.g., name, email, phone number).
- Idempotent operations to prevent duplicate entries or erroneous multiple updates from re-processing.

### 5.2. Out of Scope

- The frontend UI dashboard for displaying metrics, logs, and providing user controls (this is a related but separate feature).
- User interface for runtime configuration of the Google Sheet ID or column mappings (initial configuration via environment variables or files).
- Real-time, push-based notifications from Google Sheets (initial implementation will likely use polling; webhooks are a potential future enhancement).
- Synchronization or deletion of contacts in Gmail based on row deletion in the Google Sheet.
- Two-way synchronization (i.e., contacts from Gmail to Google Sheets).
- Handling of highly complex or numerous custom fields beyond standard contact information unless explicitly defined in column mappings.
- Advanced conflict resolution strategies beyond "last update from the sheet wins".
- Direct user management or multi-tenant support within this specific backend workflow (assumes operation under a single authenticated Google account context per user session managed by `NextAuth.js`, or a dedicated service account if applicable for system-wide operation).
- The Google App Verification process itself (though the design must be compliant with requirements for eventual verification).

## 6. Dependencies

### 6.1. Internal Dependencies

- Configuration module/service for accessing settings (sheet ID, mappings, API credentials etc.).
- Logging module/service.
- `NextAuth.js` integration for handling Google OAuth 2.0 flow and token management.
- (Potentially) A database if `NextAuth.js` is configured with a database adapter for persistent session/token storage.
- API routes within the Next.js application to expose control (activate/deactivate) and status endpoints for the frontend.

### 6.2. External Dependencies

- **Google Sheets API:** For reading contact data.
- **Google People API:** For creating and updating Gmail contacts.
- **`googleapis` Node.js client library:** Recommended SDK for interacting with Google APIs.
- **`NextAuth.js` library:** For authentication and OAuth token lifecycle management.
- **Next.js Framework:** As the runtime environment for the backend logic.
- **TypeScript:** Programming language.
- Reliable internet connectivity to Google services.
- A configured Google Cloud Platform (GCP) project with:
    - Google Sheets API enabled.
    - Google People API enabled.
    - OAuth 2.0 credentials (client ID, client secret) configured with appropriate redirect URIs for `NextAuth.js`.

## 7. UI/UX Considerations (for the Backend Feature)

While this is primarily a backend feature, its design must support the user experience of the associated (but separate) frontend dashboard:

- **Clarity of Status:** The backend must provide clear and easily interpretable status information (e.g., workflow active/inactive, timestamp of last successful sync, number of contacts synced in last run, count of recent errors) that can be surfaced on the UI.
- **Responsiveness to Control:** The backend must reliably and promptly respond to activation/deactivation requests initiated from the UI via the control API.
- **Actionable Error Information:** Errors logged by the backend should be structured and detailed enough to help users or administrators understand issues. Summaries or key error details might be exposed via the status API for display on the UI.
- **Initial Authorization:** The OAuth consent flow, managed by `NextAuth.js`, is a critical UX step. The backend setup must ensure this flow is smooth for the user when they first authorize the application.

## 8. API Design (Interactions)

This section details the interactions with external Google APIs and the conceptual internal APIs for workflow control.

### 8.1. Google Sheets API (Input)

- **Endpoint:** `spreadsheets.values.get` or `spreadsheets.values.batchGet`
- **Purpose:** To read data rows from the configured Google Sheet and range.
- **Authentication:** OAuth 2.0 access token obtained via `NextAuth.js` with scope `https://www.googleapis.com/auth/spreadsheets.readonly` (or `https://www.googleapis.com/auth/spreadsheets` if writing back status/logs to the sheet is ever considered).
- **Change Detection Strategy:**
    - **Polling (Initial):** Regularly fetch data and compare against a stored state (e.g., last processed row, checksum of data) to detect new/updated rows.
    - **Webhook (Future Enhancement):** Could involve Google Apps Script to push notifications to a backend endpoint.

### 8.2. Google People API (Output)

- **Endpoints:**
    - `people.createContact`: To create new contacts.
    - `people.updateContact`: To update existing contacts. Requires the contact's `resourceName` and an `etag` for optimistic concurrency control.
    - `people.searchContacts` (or `people.connections.list` with a query parameter): To search for existing contacts by a unique identifier (e.g., email) to determine if an operation should be a create or an update.
- **Authentication:** OAuth 2.0 access token obtained via `NextAuth.js` with scope `https://www.googleapis.com/auth/contacts`.
- **Key Considerations:** Use of `personFields` parameter to request only necessary data and `updatePersonFields` for updates to ensure atomicity and avoid accidental data overwrites.

### 8.3. Internal Control API (Conceptual - for Frontend Interaction)

These would be Next.js API routes:

- **`POST /api/workflow/contact-sync/activate`**
    - **Purpose:** Activates the background contact synchronization process.
    - **Response:** Success/failure status.
- **`POST /api/workflow/contact-sync/deactivate`**
    - **Purpose:** Deactivates the background contact synchronization process.
    - **Response:** Success/failure status.
- **`GET /api/workflow/contact-sync/status`**
    - **Purpose:** Returns the current operational status of the sync workflow.
    - **Response:** JSON object containing status (e.g., `active`, `inactive`), `lastSyncTimestamp`, `contactsProcessedLastRun`, `errorCount`, potentially recent log snippets or error messages.