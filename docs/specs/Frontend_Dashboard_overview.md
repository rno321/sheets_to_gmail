# Feature Overview Specification: Frontend Dashboard

## 1. Introduction

This document outlines the specification for the Frontend Dashboard feature. The primary purpose of this dashboard is to provide users with a user interface (UI) to monitor metrics related to the backend contact sync workflow and to control its activation state. This feature is part of a larger project aimed at automating the synchronization of contacts from a Google Sheet to Gmail, as detailed in the `MyProject_Blueprint.md`.

The dashboard will be built using Next.js and TypeScript, and will include Google Single Sign-On (SSO) for user authentication, as per the project requirements and insights from the `research/05_final_report/01_executive_summary.md`.

## 2. User Stories

As part of the :UserStoryMapping process, the following user stories have been identified:

*   **US1:** As a user, I want to view key metrics about the contact sync workflow (e.g., number of contacts synced, errors, last sync time) so that I can understand its operational status and performance.
*   **US2:** As a user, I want to be able to activate the contact sync workflow through the dashboard so that new contacts from my Google Sheet are automatically synced to my Gmail contacts.
*   **US3:** As a user, I want to be able to deactivate the contact sync workflow through the dashboard so that the automatic syncing of contacts is paused.
*   **US4:** As a user, I want to log in to the dashboard securely and conveniently using my Google account (SSO) so that I can access its features.

## 3. Acceptance Criteria

The :AcceptanceCriteriaDefinition for this feature includes:

**AC1: Metrics Display**
*   The dashboard MUST display the total number of contacts successfully synced.
*   The dashboard MUST display the number of errors encountered during the sync process.
*   The dashboard MUST display the timestamp of the last successful sync.
*   Metrics displayed on the dashboard SHOULD be updated periodically or in near real-time to reflect the latest status.

**AC2: Workflow Control**
*   The dashboard MUST provide a clear visual indicator (e.g., toggle switch, button with status text) showing the current status (active/inactive) of the contact sync workflow.
*   Users MUST be able to click a control (e.g., "Activate" button or toggle) to initiate the backend contact sync workflow.
*   Users MUST be able to click a control (e.g., "Deactivate" button or toggle) to stop the backend contact sync workflow.
*   The UI MUST provide feedback (e.g., success message, status change) to the user confirming the change in workflow status.

**AC3: Google Single Sign-On (SSO)**
*   A "Sign in with Google" button MUST be prominently displayed for unauthenticated users.
*   Clicking the "Sign in with Google" button MUST initiate the Google OAuth 2.0 authentication flow.
*   Upon successful Google authentication, the user MUST be redirected to the main dashboard view.
*   If Google authentication fails, an appropriate and user-friendly error message MUST be displayed.
*   The system MUST manage user sessions; authenticated users should remain logged in across browser sessions until explicitly logged out or the session expires.
*   A "Logout" button or functionality MUST be available, and using it MUST terminate the user's session and redirect them appropriately (e.g., to a login page).

## 4. Requirements

The :RequirementsElicitation process has identified the following:

**4.1. Functional Requirements**
*   **FR1:** The system shall display key performance indicators (KPIs) of the contact sync workflow, including:
    *   Total contacts synced.
    *   Number of sync errors.
    *   Timestamp of the last sync.
    *   Current workflow status (active/inactive).
*   **FR2:** The system shall provide UI controls to allow users to activate the backend contact sync workflow.
*   **FR3:** The system shall provide UI controls to allow users to deactivate the backend contact sync workflow.
*   **FR4:** The system shall implement user authentication via Google Single Sign-On (SSO) using `NextAuth.js`.

**4.2. Non-Functional Requirements**
*   **NFR1: Technology Stack:** The frontend dashboard MUST be developed using Next.js and TypeScript.
*   **NFR2: Security:** All authentication mechanisms, especially Google SSO and token handling, MUST follow security best practices as outlined by `NextAuth.js` and Google. Sensitive data must be handled securely.
*   **NFR3: Usability:** The dashboard interface MUST be intuitive, user-friendly, and easy to navigate.
*   **NFR4: Performance:** The dashboard SHOULD load within 3 seconds on a standard internet connection. Metric updates SHOULD be responsive and not degrade UI performance.
*   **NFR5: Reliability:** Workflow activation/deactivation controls MUST reliably communicate with the backend and reflect the true state of the workflow.
*   **NFR6: Accessibility:** The dashboard SHOULD adhere to WCAG 2.1 Level AA guidelines where feasible.

**4.3. Data Requirements**
*   Metrics data (synced count, error count, last sync time, status) will be fetched from dedicated backend API endpoints.
*   User authentication status and session information will be managed by `NextAuth.js`.

## 5. Scope

The :ScopeDefinition for the Frontend Dashboard is as follows:

**5.1. In Scope**
*   Development of the UI for displaying contact sync metrics (synced count, error count, last sync time, status).
*   Implementation of UI controls (e.g., buttons, toggles) for activating and deactivating the backend contact sync workflow.
*   Integration of Google Single Sign-On (SSO) using `NextAuth.js` for user authentication.
*   Display of basic success/error messages related to UI operations (e.g., "Workflow activated successfully," "Failed to update workflow status").
*   Frontend components necessary to render the dashboard.

**5.2. Out of Scope**
*   The backend contact sync workflow logic itself (this dashboard interacts with it but does not implement it).
*   Advanced user management features beyond Google SSO (e.g., user roles, permissions, profile management).
*   Detailed historical data views, trend analysis, or charting of metrics.
*   Configuration of the sync workflow parameters from the UI (e.g., Google Sheet ID, sync frequency). These are assumed to be configured elsewhere.
*   Mobile-specific UI optimization (desktop-first approach; responsive design for common desktop resolutions is expected).
*   Real-time notifications or alerts beyond dashboard display.

## 6. Dependencies

The :DependencyIdentification process highlights the following:

**6.1. Internal Dependencies**
*   **Backend Contact Sync Workflow:** The dashboard is critically dependent on the backend for:
    *   API endpoints to fetch sync metrics.
    *   API endpoints to activate/deactivate the workflow.
*   **`NextAuth.js` Library:** For implementing Google SSO and managing user sessions.
*   **Project Build System/Environment:** Standard Next.js/Node.js build and runtime environment.

**6.2. External Dependencies**
*   **Google Cloud Platform / Google APIs:**
    *   Google Identity Platform (OAuth 2.0) for user authentication.
*   **Internet Connectivity:** Required for users to access the dashboard and for the dashboard to communicate with Google services and backend APIs.

## 7. UI/UX Considerations (High-Level)

*   **Layout:** A clean, intuitive, and uncluttered dashboard layout. Key metrics should be immediately visible. Workflow controls should be prominent and unambiguous.
*   **Visual Design:** Adhere to a modern, professional web application aesthetic. Consider using a component library (e.g., Material UI, Tailwind CSS components) for consistency and development speed.
*   **User Feedback:** Provide clear visual feedback for all user interactions:
    *   Loading states when fetching data or performing actions.
    *   Success messages upon successful operations (e.g., workflow status change).
    *   Clear error messages if an operation fails or data cannot be retrieved.
*   **Responsiveness:** The dashboard should be responsive and usable on standard desktop screen resolutions.
*   **Accessibility:** Design with accessibility in mind (e.g., sufficient color contrast, keyboard navigability for controls).

## 8. API Design (Frontend Perspective - Expected Backend Endpoints)

The frontend dashboard will expect the following API endpoints to be provided by the backend:

*   **`GET /api/workflow/status`**
    *   **Description:** Fetches the current status and metrics of the contact sync workflow.
    *   **Authentication:** Requires authenticated user session (managed by `NextAuth.js`).
    *   **Expected Response Body (JSON):**
        ```json
        {
          "status": "active" | "inactive" | "error",
          "metrics": {
            "contactsSynced": number,
            "syncErrors": number,
            "lastSyncTimestamp": "YYYY-MM-DDTHH:mm:ssZ" | null
          },
          "errorDetails": string | null // If status is 'error'
        }
        ```

*   **`POST /api/workflow/activate`**
    *   **Description:** Sends a request to activate the backend contact sync workflow.
    *   **Authentication:** Requires authenticated user session.
    *   **Expected Request Body:** Empty or minimal payload if needed.
    *   **Expected Response Body (JSON):**
        ```json
        {
          "success": boolean,
          "message": string, // e.g., "Workflow activated successfully" or error message
          "newStatus": "active" | "inactive" // Reflects the new status post-operation
        }
        ```

*   **`POST /api/workflow/deactivate`**
    *   **Description:** Sends a request to deactivate the backend contact sync workflow.
    *   **Authentication:** Requires authenticated user session.
    *   **Expected Request Body:** Empty or minimal payload if needed.
    *   **Expected Response Body (JSON):**
        ```json
        {
          "success": boolean,
          "message": string, // e.g., "Workflow deactivated successfully" or error message
          "newStatus": "active" | "inactive" // Reflects the new status post-operation
        }
        ```

These API interactions will be secured using the session tokens obtained via `NextAuth.js` and Google SSO.