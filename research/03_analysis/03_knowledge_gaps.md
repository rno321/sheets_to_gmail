# Knowledge Gaps

This document lists unanswered questions, areas needing deeper exploration, or specifics not yet fully clarified by the initial data collection. These gaps will drive targeted research cycles.

## High Priority Gaps

1.  **Specific Google People API Rate Limits & Quotas (Verification Needed):**
    *   **Gap:** An official-looking documentation link (`https://developers.google.com/people/legacy/limits`) has been identified. However, due to persistent AI tool timeouts, the specific numerical values for Google People API quotas (e.g., requests per 100 seconds per user/project, daily limits) from this page could not be automatically extracted and summarized.
    *   **Required for:** Accurately assessing the feasibility of syncing large numbers of contacts and for designing robust error handling and quota management strategies for the People API.
    *   **Action:** **Manual verification of the identified link (`https://developers.google.com/people/legacy/limits`) by the development team is required to extract and document the precise quota figures.**

2.  **Detailed Implementation Patterns for Background Sync Worker (Next.js/TypeScript):**
    *   **Gap:** The conceptual approaches for authenticating background tasks (service accounts, user-delegated tokens via `NextAuth.js` + DB adapter) are understood. However, detailed patterns for the following are needed:
        *   Triggering mechanisms for the background worker in a Next.js context (e.g., best practices for cron jobs calling Next.js API routes, using serverless functions with timers, or queue-based processing).
        *   Robust state management for the sync process (e.g., reliably tracking the last synced row/timestamp from Google Sheets, managing error states for individual rows/contacts to allow retries or skipping).
        *   Practical examples or established patterns for a long-running/scheduled background worker in Next.js/TypeScript to acquire, use, and refresh Google OAuth tokens (especially user-delegated ones stored via a `NextAuth.js` adapter) when it's operating independently of an active user session.
    *   **Required for:** Designing a reliable and resilient backend sync workflow. Addresses "potential challenges."
    *   **Action:** Research "Next.js background jobs TypeScript," "Next.js scheduled tasks Google API," "NextAuth.js database adapter background worker token management."

3.  **Transactionality and Atomicity in Contact Syncing (People API):**
    *   **Gap:**
        *   Is updating a single `Person` resource via `people.updateContact` atomic (i.e., all specified fields update successfully, or none do)? (Likely yes, but confirmation is good).
        *   More importantly, when syncing multiple contacts derived from a batch of Sheet rows, if processing one contact fails (e.g., API error, validation error), what is the best practice for handling the remaining contacts in that batch? Should the entire batch be rolled back (if possible), or should successful ones proceed and failures be logged/retried?
    *   **Required for:** Ensuring data integrity and robust error handling during the sync process. Addresses "potential challenges."
    *   **Action:** Review People API documentation for `people.updateContact` regarding atomicity. Research "batch processing best practices API," "error handling strategies for batch API operations."

4.  **Detailed Error Recovery and Retry Strategies for the Background Sync Worker:**
    *   **Gap:** General API error handling (exponential backoff) is covered. However, specific strategies for the sync worker to recover from persistent errors are needed:
        *   How to handle a Google Sheet row that is consistently malformed or causes validation errors?
        *   If a specific contact update fails repeatedly (e.g., due to an unexpected issue with that contact's data on Google's side), how does the worker avoid getting stuck on this contact?
        *   How are such unrecoverable errors logged and reported to an administrator or on the dashboard?
        *   Strategies for partial success and resuming a sync after a worker crash or restart.
    *   **Required for:** Building a fault-tolerant sync mechanism. Addresses "potential challenges."
    *   **Action:** Research "robust background task error handling," "dead-letter queues for background jobs," "stateful retry mechanisms for batch processing."

## Medium Priority Gaps

5.  **Scalability Considerations for Change Detection in Google Sheets (High Volume):**
    *   **Gap:** While polling, Apps Script webhooks, and Drive API notifications are identified, their performance characteristics and limitations under high-volume scenarios (very large sheets, very frequent updates) are not deeply explored. Are there more advanced patterns, or specific configurations of these methods, that are better suited for scalability?
    *   **Required for:** Ensuring the solution can scale if the number of contacts or update frequency grows significantly.
    *   **Action:** Research "Google Sheets API performance large datasets," "scaling Google Apps Script webhooks," "efficiently diffing large Google Sheets."

6.  **User Experience (UX) Best Practices for OAuth Consent & Token Revocation:**
    *   **Gap:** The technicals of OAuth scopes and token management are clear. However, best practices for:
        *   Clearly explaining the need for sensitive scopes (like `contacts`) to the user during the consent flow.
        *   Providing an intuitive and accessible way for users to disconnect their Google account (revoke token access) from the application via the dashboard.
        *   Ensuring the backend fully handles token revocation on Google's side and cleans up local token storage when a user disconnects.
    *   **Required for:** Building user trust and ensuring compliance. Addresses "best practices."
    *   **Action:** Research "OAuth consent screen best practices," "user-initiated token revocation UX," "Google API revoke token flow."

## Low Priority Gaps

7.  **"Other Contacts" vs. "My Contacts" (Google People API):**
    *   **Gap:** The `https://www.googleapis.com/auth/contacts.other.readonly` scope was noted. It's unclear if contacts created via `people.createContact` automatically go into the main "My Contacts" list or if they could end up in "Other Contacts," and if this has any implications for visibility or management.
    *   **Required for:** Complete understanding of contact categorization.
    *   **Action:** Briefly check People API documentation on `createContact` behavior regarding contact lists/groups or search for "Google People API createContact 'Other Contacts'".

8.  **Defining Useful Dashboard Metrics for the Sync Workflow:**
    *   **Gap:** The project blueprint mentions a "dashboard with metrics." Specific, useful metrics to display for a contact syncing workflow have not been defined.
    *   **Required for:** Informing frontend development and providing value to the user.
    *   **Action:** Brainstorm typical metrics: number of contacts synced (total, last run), sync successes/failures, last successful sync timestamp, number of pending contacts (if applicable), API error rate.

---
*This file is critical for the :RecursiveLearning process. Each significant gap listed here should ideally lead to one or more :TargetedQuerying cycles to fill the missing information.*