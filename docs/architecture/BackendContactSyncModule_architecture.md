# Module Architecture: BackendContactSyncModule

**Version:** 1.0
**Date:** 2025-05-08
**Author:** Roo (Architect AI)

## 1. Introduction

This document outlines the high-level module architecture for the **BackendContactSyncModule**. This module is responsible for monitoring a specified Google Sheet for new or updated contact entries, extracting these details, and then creating or updating corresponding contacts in the user's Gmail contacts via the Google People API.

This architecture is derived from the [Feature Overview Specification: Backend Contact Sync Workflow](docs/specs/Backend_Contact_Sync_Workflow_overview.md).

## 2. Architectural Goals

*   **Modularity:** Design a system with clearly defined, loosely coupled components.
*   **Reliability:** Ensure robust error handling, retries, and secure authentication.
*   **Maintainability:** Produce well-structured, understandable, and configurable code.
*   **Scalability:** Consider the ability to handle a reasonable volume of contact updates.
*   **Security:** Prioritize secure handling of credentials and data in transit and at rest.

## 3. Architectural Overview

The BackendContactSyncModule will be implemented as a set of services and components within a Next.js backend environment, utilizing TypeScript. It will primarily operate as a background process, polling a Google Sheet for changes, and will expose API endpoints for control and status monitoring.

### 3.1. Core Architectural Pattern

A **modular, service-oriented architecture** will be adopted. Each major function of the sync workflow will be encapsulated within a distinct component or service. The overall process will be event-driven, initiated by a polling mechanism, and controlled via API endpoints.

### 3.2. Key Components

The system will comprise the following key components:

1.  **API Endpoints (Next.js API Routes):**
    *   **Responsibilities:** Expose HTTP endpoints for external control (activate, deactivate) and status queries of the sync workflow. Interface with the `WorkflowController`.
    *   **Endpoints (as per spec):**
        *   `POST /api/workflow/contact-sync/activate`
        *   `POST /api/workflow/contact-sync/deactivate`
        *   `GET /api/workflow/contact-sync/status`
    *   **Technology:** Next.js API Routes.

2.  **Workflow Controller/Orchestrator:**
    *   **Responsibilities:** Manages the lifecycle (start, stop, status) of the sync process. Schedules and triggers the `SheetMonitor`. Persists and reports workflow state (active/inactive, last sync time, basic stats).
    *   **Interactions:** API Endpoints, `SheetMonitor`, `ConfigurationManager`, `LoggingService`.

3.  **Configuration Manager:**
    *   **Responsibilities:** Provides centralized access to all module configurations (e.g., Google Sheet ID, sheet tab/range, column mappings for contact fields, polling interval, API retry limits). Ensures configurations are loaded securely (e.g., from environment variables or a dedicated configuration file).
    *   **Interactions:** Used by most other components.

4.  **Authentication Manager (`NextAuth.js` Integration):**
    *   **Responsibilities:** Handles OAuth 2.0 authentication and token management for Google Sheets API and Google People API. Securely stores and refreshes access/refresh tokens using `NextAuth.js` capabilities. Provides valid access tokens to API client components.
    *   **Technology:** `NextAuth.js`.
    *   **Interactions:** `GoogleSheetReader`, `GoogleContactsManager`.

5.  **Sheet Monitor & Poller:**
    *   **Responsibilities:** Periodically polls the configured Google Sheet for new or updated contact entries. Implements change detection logic (e.g., by tracking the last processed row or using checksums). Initiates the data processing flow upon detecting changes.
    *   **Interactions:** `WorkflowController` (for scheduling), `GoogleSheetReader`, `DataProcessor`, `ConfigurationManager`, `LoggingService`.

6.  **Google Sheet Reader:**
    *   **Responsibilities:** Fetches data from the specified Google Sheet using the Google Sheets API. Handles API-specific errors (e.g., rate limits, permission issues) with retry mechanisms (e.g., exponential backoff).
    *   **Technology:** `googleapis` Node.js client library.
    *   **Interactions:** `SheetMonitor`, `AuthenticationManager`, `ConfigurationManager`, `LoggingService`.

7.  **Data Processor & Mapper:**
    *   **Responsibilities:** Receives raw data rows from the `SheetMonitor`. Performs data validation against expected formats/types. Maps data from sheet columns to a structured contact object suitable for the Google People API, based on configurable mappings.
    *   **Interactions:** `SheetMonitor`, `GoogleContactsManager`, `ConfigurationManager`, `LoggingService`.

8.  **Google Contacts Manager:**
    *   **Responsibilities:** Interacts with the Google People API to create new contacts or update existing ones. Implements logic to search for existing contacts (to differentiate create vs. update) using a unique identifier (e.g., email). Ensures operations are idempotent. Handles People API-specific errors, rate limits, and retries.
    *   **Technology:** `googleapis` Node.js client library.
    *   **Interactions:** `DataProcessor`, `AuthenticationManager`, `ConfigurationManager`, `LoggingService`.

9.  **Logging Service:**
    *   **Responsibilities:** Provides a unified interface for logging events, errors, and operational messages from all components. Supports different log levels and structured logging where appropriate.
    *   **Interactions:** Used by all other components.

### 3.3. Data Flow Diagram (Conceptual)

```mermaid
sequenceDiagram
    participant FE as Frontend/Admin
    participant API as API Endpoints
    participant WC as WorkflowController
    participant SM as SheetMonitor
    participant GSR as GoogleSheetReader
    participant DP as DataProcessor
    participant GCM as GoogleContactsManager
    participant AuthM as AuthenticationManager
    participant ConfigM as ConfigurationManager
    participant LogS as LoggingService

    FE->>+API: POST /api/workflow/contact-sync/activate
    API->>+WC: activateWorkflow()
    WC->>LogS: Log activation
    WC->>SM: startPolling()
    deactivate WC
    deactivate API

    loop Polling Interval
        SM->>+ConfigM: getConfig()
        ConfigM-->>-SM: Sheet ID, range, etc.
        SM->>+AuthM: getAccessToken("sheets")
        AuthM-->>-SM: AccessToken
        SM->>+GSR: fetchData(config, token)
        GSR->>LogS: Log sheet fetch attempt
        GSR-->>-SM: Raw Sheet Data / Error
        SM->>LogS: Log data received/error
        SM->>SM: Detect Changes (New/Updated Rows)
        alt Changes Detected
            SM->>+DP: processChanges(changedRows)
            loop For Each Changed Row
                DP->>ConfigM: getColumnMappings()
                ConfigM-->>DP: Mappings
                DP->>DP: Validate & Map Data
                DP->>LogS: Log data processing
                DP->>+GCM: syncContact(contactObject)
                GCM->>+AuthM: getAccessToken("people")
                AuthM-->>-GCM: AccessToken
                GCM->>GCM: searchContact(email, token)
                alt Contact Exists
                    GCM->>GCM: updateContact(contact, token)
                else Contact Not Found
                    GCM->>GCM: createContact(contact, token)
                end
                GCM->>LogS: Log sync operation (success/failure)
                GCM-->>-DP: Sync Result
            end
            DP-->>-SM: Processing Complete
        end
    end

    FE->>+API: GET /api/workflow/contact-sync/status
    API->>+WC: getStatus()
    WC-->>-API: Workflow Status (JSON)
    API-->>-FE: Workflow Status (JSON)
```

*(Note: Mermaid diagram illustrates a simplified sequence. Error handling, retries, and detailed token management flows are implied within component responsibilities.)*

## 4. Key Architectural Decisions & Considerations

*   **Technology Stack:** Next.js (backend), TypeScript, `NextAuth.js` for authentication, `googleapis` for Google API interaction. This aligns with the project's existing stack and requirements.
*   **Authentication Strategy:** Centralized OAuth 2.0 token management via `NextAuth.js` and the `AuthenticationManager` component. This ensures secure and consistent handling of credentials for background processes.
*   **Change Detection:** Initial implementation will use a polling mechanism (`SheetMonitor`) as specified. This is simpler to implement but may have latency. Future enhancements could explore Google Sheet webhooks for more real-time updates.
*   **Configuration Management:** Externalized configuration (sheet ID, mappings, polling interval) via `ConfigurationManager` is crucial for flexibility and maintainability without code changes.
*   **Idempotency:** The `GoogleContactsManager` must be designed to handle re-processing of the same sheet data without creating duplicate contacts or causing unintended multiple updates. This is critical for reliability.
*   **Error Handling and Retries:** Robust error handling, including exponential backoff strategies for API calls (within `GoogleSheetReader` and `GoogleContactsManager`), is essential for dealing with transient network issues or API rate limits.
*   **Logging:** Comprehensive logging via a dedicated `LoggingService` will be implemented for monitoring, debugging, and auditing purposes.
*   **API Contract for Control:** The defined API endpoints (`/api/workflow/contact-sync/...`) provide a clear contract for the frontend or other services to control and monitor the sync workflow.
*   **Scalability:** While the initial design focuses on a single sheet and polling, the component-based architecture allows for future optimizations. For instance, the `GoogleContactsManager` could potentially be adapted for batch operations if the Google People API supports them effectively for the use case. Resource management (API quotas) will be a key consideration.
*   **Security:** Adherence to secure coding practices, HTTPS for all external communication, and secure storage/handling of sensitive data (API keys, tokens) are paramount. The design must be compliant with Google's requirements for applications using sensitive scopes.
*   **Modularity & Testability:** The separation of concerns into distinct components facilitates unit testing and integration testing. For example, the `DataProcessor` can be tested independently of actual API calls.

## 5. Deployment Considerations (Next.js Backend)

*   The backend workflow will run as part of the Next.js application.
*   If the polling mechanism is long-running, care must be taken to ensure it doesn't interfere with the request-response lifecycle of other API routes or serverless function timeouts if deployed in such an environment.
    *   For robust, long-running background tasks, a separate worker process or a job queue system (e.g., BullMQ, or platform-specific services like Vercel Cron Jobs if suitable) might be considered as a future enhancement if simple `setInterval` within the Next.js server instance proves insufficient or unreliable at scale. The current spec implies it runs within the Next.js backend environment, so initial implementation will aim for that.
*   Environment variables will be the primary method for supplying configuration, especially sensitive details.

## 6. Future Enhancements (Out of Scope for Initial Architecture)

*   **Webhook-based Change Detection:** For near real-time updates from Google Sheets.
*   **Two-way Sync:** Synchronizing changes from Gmail contacts back to the Google Sheet.
*   **Deletion Handling:** Processing deletions in the Google Sheet to reflect in Gmail contacts.
*   **Advanced Conflict Resolution:** More sophisticated strategies than "last sheet update wins."
*   **UI for Configuration:** Allowing users to configure sheet ID and mappings via a frontend interface.

This architecture provides a solid foundation for developing the BackendContactSyncModule, addressing the core requirements outlined in the feature specification while allowing for future evolution.