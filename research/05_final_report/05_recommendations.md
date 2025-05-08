# Recommendations

Based on the comprehensive research conducted, the following recommendations are provided for the development of the Google Sheets to Gmail (Contacts) sync workflow:

1.  **Prioritize Secure and Robust OAuth Token Management:**
    *   **Action:** Implement Google SSO using `NextAuth.js`. Configure it to request `access_type: "offline"` to obtain refresh tokens.
    *   **Action:** Utilize a `NextAuth.js` database adapter (e.g., with Prisma and PostgreSQL or MongoDB) for secure, persistent storage of refresh tokens. Encrypt refresh tokens at the application level before storing them in the database.
    *   **Action:** Develop and thoroughly test the access token refresh logic within `NextAuth.js` callbacks, ensuring the background worker can always obtain valid access tokens.

2.  **Develop a Resilient Background Sync Worker:**
    *   **Action:** Choose a suitable mechanism for running background tasks in Next.js (e.g., Vercel Cron Jobs if deploying on Vercel, or a library like BullMQ with Redis if more complex queueing is needed for self-hosted solutions).
    *   **Action:** Implement robust state management for the sync worker. This includes reliably tracking the last processed row/timestamp from Google Sheets and managing error states for individual contacts to allow for retries or skipping problematic entries.
    *   **Action:** Design the worker to gracefully handle API errors (using exponential backoff), validation errors, and potential crashes, ensuring it can resume or report issues clearly.

3.  **Implement Efficient and Considerate API Usage:**
    *   **Action:** Use batch operations (`spreadsheets.values.batchGet`, `people.batchCreateContacts`, `people.batchUpdateContacts`) wherever possible to minimize API calls.
    *   **Action:** Employ field masks in all API calls to fetch or update only necessary data.
    *   **Action:** Manually verify and adhere to the specific rate limits and quotas for both Google Sheets API and Google People API from their official documentation. Implement monitoring of API usage via Google Cloud Console.
    *   **Action:** For the People API, consistently use `etags` when updating contacts (`people.updateContact`) to ensure optimistic concurrency control and prevent lost updates.

4.  **Focus on Data Integrity and Idempotency:**
    *   **Action:** Before creating a new contact via the People API, always search for an existing contact using a unique identifier from the Sheet (e.g., email address) to prevent duplicates.
    *   **Action:** Implement comprehensive data validation (e.g., using `zod`) for data read from Google Sheets before attempting to map it to People API `Person` objects.
    *   **Action:** Define a clear strategy for handling rows/contacts that consistently fail validation or API operations (e.g., log, skip, and report).

5.  **Design a Clear User Experience for Consent and Control:**
    *   **Action:** Clearly explain the need for requested OAuth scopes (especially the sensitive `contacts` scope) on the consent screen and within the application's UI/documentation.
    *   **Action:** Provide an intuitive interface on the dashboard for users to activate/deactivate the sync workflow and to disconnect their Google account (which should trigger token revocation on Google's side and deletion of stored tokens).

6.  **Address Knowledge Gaps Systematically:**
    *   **Action (High Priority):** Manually verify and document the precise numerical quotas for the Google People API from `https://developers.google.com/people/legacy/limits`.
    *   **Action (High Priority):** Research and prototype detailed implementation patterns for the background sync worker, focusing on triggering, state management, and independent token acquisition/refresh.
    *   **Action (High Priority):** Investigate atomicity of People API operations and define a clear strategy for handling partial failures in batch syncs.
    *   **Action (Medium Priority):** Explore scalability aspects of Sheets change detection if very high volume is anticipated.
    *   **Action (Low Priority):** Clarify contact categorization ("Other Contacts" vs. "My Contacts") if it becomes relevant.
    *   **Action (Low Priority):** Define specific, useful metrics for the dashboard.

7.  **Plan for Google App Verification:**
    *   **Action:** Factor the Google OAuth app verification process into the project timeline, as it's required for apps using sensitive scopes before public release. Start this process early if possible.

8.  **Iterative Development and Thorough Testing:**
    *   **Action:** Develop the system iteratively, focusing on core components first (authentication, basic API interaction, background worker).
    *   **Action:** Implement thorough unit, integration, and end-to-end tests, especially for the authentication flow, API interactions, and the sync logic. Mock Google API responses for reliable testing.

By following these recommendations, the project team can build a robust, secure, and user-friendly contact synchronization tool that effectively leverages the Google Workspace ecosystem.