# Integrated Model of the Contact Sync Workflow

This document presents a conceptual model integrating the key findings for building an automation workflow that syncs contacts from Google Sheets to Gmail (via Google People API), using TypeScript and Next.js.

## Core Components and Flow

```mermaid
graph TD
    A[Google Sheet: Contact Data Source] --> B{Next.js Backend: Workflow Engine};
    B --> C[Google Sheets API: Read Data];
    C --> B;
    B --> D[Google People API: Create/Update Contacts];
    D --> E[User's Google Contacts];
    F[User/Admin] --> G{Next.js Frontend: Dashboard};
    G --> H[Google SSO via NextAuth.js: Authentication];
    H --> G;
    G --> B; subgraph Backend Services
        B;
        I[Token Management: NextAuth.js + DB Adapter];
        J[Change Detection Logic: Polling/Webhook];
        K[Data Parsing & Validation];
        L[API Client: googleapis];
        M[Background Task Runner: Cron/Queue];
        I --> L;
        J --> B;
        K --> B;
        L --> C;
        L --> D;
        M --> B;
    end

    subgraph User Interaction
        G;
        H;
    end

    subgraph External Google Services
        A;
        C;
        D;
        E;
    end

    %% Styling (optional)
    classDef backend fill:#f9f,stroke:#333,stroke-width:2px;
    classDef frontend fill:#ccf,stroke:#333,stroke-width:2px;
    classDef googleapi fill:#cfc,stroke:#333,stroke-width:2px;

    class B,I,J,K,L,M backend;
    class G,H frontend;
    class A,C,D,E googleapi;
```

## Key Architectural Considerations & Interactions:

1.  **Data Source (Google Sheet - A):**
    *   The primary source of contact information.
    *   Accessed via the Google Sheets API (C).

2.  **Workflow Engine (Next.js Backend - B):**
    *   The central orchestrator of the sync process.
    *   Runs as a background task/service (M).
    *   **Change Detection (J):** Implements logic (e.g., polling the Sheet via Sheets API, or reacting to a webhook from an Apps Script) to identify new or updated rows.
    *   **Data Processing:**
        *   Fetches data using the Google Sheets API (C) via the `googleapis` client (L).
        *   Parses and validates (K) the incoming sheet data against a defined contact schema (e.g., using `zod`).
    *   **Contact Syncing:**
        *   For each valid contact row:
            *   Searches Google Contacts via People API (D) to check for existence (using email as a unique key).
            *   If exists, updates the contact (using `people.updateContact` with `etag` for concurrency).
            *   If not, creates a new contact (using `people.createContact`).
    *   **Authentication & Authorization (I, L):**
        *   Uses OAuth 2.0 tokens (managed by `NextAuth.js` and likely stored via a database adapter (I)) to authenticate with Google Sheets and People APIs.
        *   Handles token refresh for long-lived access.

3.  **Authentication (NextAuth.js - H, I):**
    *   Users authenticate to the dashboard (G) via Google SSO using `NextAuth.js` (H).
    *   `NextAuth.js`, configured with a database adapter (I), securely stores OAuth `refresh_token`s and manages `access_token`s. These tokens are used by the backend workflow (B) to act on behalf of the user.
    *   Requires appropriate OAuth scopes for Sheets (read) and People API (contacts).

4.  **Dashboard (Next.js Frontend - G):**
    *   Provides UI for users/admins to:
        *   Authenticate via Google SSO (H).
        *   View workflow metrics (e.g., sync status, errors).
        *   Activate/deactivate the sync workflow.
        *   Potentially manage settings (e.g., Sheet ID to monitor).
    *   Communicates with the Next.js backend (B) for control actions and to fetch metrics.

5.  **Error Handling & Logging:**
    *   Robust error handling (including retries with exponential backoff for API calls) is implemented throughout the backend workflow.
    *   Comprehensive logging for monitoring and debugging.

## Key Technologies & Libraries:

*   **Next.js:** Framework for both frontend (dashboard) and backend (API routes, workflow logic).
*   **TypeScript:** For type safety across the application.
*   **`NextAuth.js`:** For Google SSO and OAuth token management.
*   **`googleapis`:** Official Node.js client library for Google Sheets and People APIs.
*   **Validation Library (e.g., `zod`):** For data validation.
*   **Database (e.g., PostgreSQL, MongoDB):** Used with a `NextAuth.js` adapter for persistent storage of OAuth tokens and potentially workflow state.
*   **Task Runner/Scheduler (e.g., cron, BullMQ, Vercel Cron Jobs):** To trigger the background sync process.

This model integrates the findings on API usage, authentication, data handling, and the roles of different components in the system. Further details on specific implementation patterns for background tasks and advanced error handling are noted as knowledge gaps.