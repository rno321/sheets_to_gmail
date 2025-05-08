# Module Architecture: FrontendDashboardModule

## 1. Introduction

This document outlines the high-level architecture for the `FrontendDashboardModule`. Its primary purpose is to provide a user interface (UI) for users to monitor metrics related to the backend contact sync workflow and to control its activation state. This module will be built using Next.js and TypeScript, incorporating Google Single Sign-On (SSO) via `NextAuth.js`.

This architecture is based on the requirements detailed in the [`Frontend_Dashboard_overview.md`](../../specs/Frontend_Dashboard_overview.md) specification.

## 2. Architectural Goals

The architecture for the `FrontendDashboardModule` aims to achieve:

*   **:Modularity:** Clearly defined components with distinct responsibilities.
*   **:Maintainability:** Well-structured code that is easy to understand, modify, and extend.
*   **:UserExperience:** An intuitive, responsive, and secure user interface as per NFRs (Usability, Performance, Security).
*   **:ScalabilityConsideration:** While the initial scope is focused, the architecture should allow for future enhancements with minimal refactoring.
*   **:Reliability:** Ensure dependable communication with backend services for workflow control and metrics display.

## 3. Architectural Pattern

A **Component-Based Architecture** will be adopted, leveraging the inherent structure of **Next.js** (which uses React). This pattern promotes reusability, separation of concerns, and a clear UI structure.

## 4. Key Components

The `FrontendDashboardModule` will consist of the following :CoreComponents:

1.  **Authentication Component (`AuthModule`)**:
    *   **Responsibility:** Manages user authentication via Google SSO using `NextAuth.js`. Handles login/logout flows, session management, and protects dashboard routes.
    *   **Key Interactions:** Interacts with `NextAuth.js` library and Google Identity Platform. Provides user session context to other components.

2.  **Dashboard View Component (`DashboardView`)**:
    *   **Responsibility:** Serves as the main container for the dashboard UI once a user is authenticated. Orchestrates the layout and integrates other display and control components.
    *   **Key Interactions:** Consumes user session data from `AuthModule`. Renders `MetricsDisplay` and `WorkflowControl` components.

3.  **Metrics Display Component (`MetricsDisplay`)**:
    *   **Responsibility:** Fetches and presents key metrics about the contact sync workflow (e.g., number of contacts synced, errors, last sync time, current status).
    *   **Key Interactions:** Uses the `ApiService` to fetch data from the `GET /api/workflow/status` backend endpoint. Updates the UI dynamically based on fetched data.

4.  **Workflow Control Component (`WorkflowControl`)**:
    *   **Responsibility:** Provides UI elements (e.g., buttons, toggles) to allow users to activate or deactivate the backend contact sync workflow. Displays the current workflow status.
    *   **Key Interactions:** Uses the `ApiService` to send requests to `POST /api/workflow/activate` and `POST /api/workflow/deactivate` backend endpoints. Provides user feedback on action success/failure. May trigger a refresh of the `MetricsDisplay`.

5.  **API Service Layer (`ApiService`)**:
    *   **Responsibility:** Abstracts all communication with the backend API endpoints. Handles request formatting, response parsing, and error handling for API calls.
    *   **Key Interactions:** Called by `MetricsDisplay` and `WorkflowControl` to interact with backend services. Implements calls to `/api/workflow/status`, `/api/workflow/activate`, and `/api/workflow/deactivate`.

6.  **State Management**:
    *   **Responsibility:** Manages the frontend application state, including user session, fetched metrics, workflow status, and UI state (e.g., loading indicators).
    *   **Approach:** For simplicity and given Next.js context, **React Context API** can be used for global state like user session. For local component state, React's built-in state management (`useState`, `useReducer`) will be used. For more complex or shared state between non-parent-child components, a lightweight global state manager like **Zustand** could be considered if needed.

## 5. Component Interactions and Data Flow

The typical data flow and component interactions are as follows:

1.  **Authentication Flow**:
    *   User navigates to the dashboard.
    *   `AuthModule` (via Next.js middleware or page-level checks with `NextAuth.js` hooks) verifies authentication.
    *   If unauthenticated, user is redirected to a login page with a "Sign in with Google" button.
    *   User clicks "Sign in with Google" -> `NextAuth.js` handles the Google OAuth 2.0 flow.
    *   Upon successful authentication, `NextAuth.js` establishes a session, and the user is redirected to the `DashboardView`.

2.  **Metrics Display Flow**:
    *   `DashboardView` renders the `MetricsDisplay` component.
    *   `MetricsDisplay` on mount (or via periodic polling/SWR) calls `ApiService.getWorkflowStatus()`.
    *   `ApiService` makes an authenticated `GET` request to `/api/workflow/status`.
    *   Backend responds with JSON data (status, metrics, lastSyncTimestamp).
    *   `ApiService` parses the response and returns it to `MetricsDisplay`.
    *   `MetricsDisplay` updates its state and renders the metrics.

3.  **Workflow Control Flow**:
    *   User interacts with a control in `WorkflowControl` (e.g., "Activate" button).
    *   `WorkflowControl` calls the relevant `ApiService` method (e.g., `ApiService.activateWorkflow()`).
    *   `ApiService` makes an authenticated `POST` request to `/api/workflow/activate` (or `/deactivate`).
    *   Backend processes the request and responds with success/failure and the new status.
    *   `ApiService` returns the response to `WorkflowControl`.
    *   `WorkflowControl` provides UI feedback (e.g., success/error message, updates button state).
    *   Optionally, `WorkflowControl` can trigger a re-fetch of metrics in `MetricsDisplay` to reflect the new state immediately.

A conceptual :SequenceDiagram for activating the workflow:
```mermaid
sequenceDiagram
    participant User
    participant DashboardView
    participant WorkflowControl
    participant ApiService
    participant Backend API

    User->>WorkflowControl: Clicks "Activate"
    WorkflowControl->>ApiService: activateWorkflow()
    ApiService->>Backend API: POST /api/workflow/activate
    Backend API-->>ApiService: {success: true, newStatus: "active"}
    ApiService-->>WorkflowControl: Response
    WorkflowControl-->>DashboardView: Update UI (status, message)
    WorkflowControl->>MetricsDisplay: (Optional) Trigger metrics refresh
```

## 6. Technology Selection

*   **Frontend Framework:** Next.js (v13+ with App Router recommended)
*   **Language:** TypeScript
*   **Authentication:** `NextAuth.js` (v5 recommended) with Google OAuth 2.0 Provider.
*   **Styling:** Tailwind CSS for utility-first styling and rapid UI development. A component library like Shadcn/UI (which uses Tailwind) could be adopted for pre-built, accessible components.
*   **State Management:** React Context API for global session state. Local component state (`useState`, `useReducer`). Zustand as an option for more complex shared state if React Context becomes unwieldy.
*   **Data Fetching & Caching:** SWR or React Query for managing server state, enabling features like caching, revalidation on focus, and optimistic updates. Native `fetch` API within `ApiService` is a simpler alternative if advanced caching is not immediately required.
*   **Linting/Formatting:** ESLint, Prettier.

## 7. High-Level Directory Structure (Next.js App Router)

A potential directory structure within the Next.js project:

```
/app
  /(dashboard)                 # Route group for authenticated dashboard pages
    /page.tsx                  # Main dashboard page (renders DashboardView)
    /layout.tsx                # Layout for dashboard pages (includes Auth check)
    /components/               # Components specific to the dashboard feature
      MetricsDisplay.tsx
      WorkflowControl.tsx
      DashboardClient.tsx      # Client component housing dashboard logic if page.tsx is RSC
  /api/
    /auth/[...nextauth]/route.ts # NextAuth.js API handlers
/components/                   # Globally shared UI components (e.g., Button, Card, Layout)
  /ui/                         # (Optional) if using Shadcn/UI or similar
/lib/                          # Utility functions, API service, NextAuth config
  authOptions.ts               # NextAuth.js configuration options
  apiService.ts                # API service layer implementation
  utils.ts                     # General utility functions
/hooks/                        # Custom React hooks
/store/                        # (Optional) if using Zustand or similar for state
/types/                        # TypeScript type definitions
  index.ts
  api.ts                       # Types for API request/responses
```

## 8. Security Considerations (:RiskAssessment)

*   **Authentication & Authorization:** Handled by `NextAuth.js`, ensuring secure session management (e.g., JWTs or database sessions, HTTPOnly cookies). All API calls to the backend from `ApiService` will include the session token.
*   **Input Validation:** While minimal for this dashboard, any user-configurable settings in the future would require validation.
*   **Cross-Site Scripting (XSS):** React inherently protects against many XSS attacks by escaping content. Care must be taken if `dangerouslySetInnerHTML` is ever used (should be avoided).
*   **Cross-Site Request Forgery (CSRF):** `NextAuth.js` provides CSRF protection for its routes. API interactions should also be protected if they involve state-changing operations not covered by `NextAuth.js`'s default mechanisms (though typically POST/PUT/DELETE requests with JSON payloads are less susceptible if correctly configured).
*   **Dependency Management:** Regularly update dependencies (Next.js, `NextAuth.js`, etc.) to patch known vulnerabilities.
*   **API Key/Secret Management:** Google OAuth credentials and any other secrets must be stored securely as environment variables, not hardcoded.

## 9. Scalability and Performance Considerations

*   **Performance:**
    *   Leverage Next.js features: Server Components (RSC) for static parts, Client Components for interactivity.
    *   Code splitting is automatic with Next.js.
    *   Image optimization with `next/image`.
    *   Efficient data fetching with SWR/React Query to prevent unnecessary re-renders and provide a responsive UI for metric updates (NFR4).
    *   Lazy loading components not immediately visible.
*   **Scalability:**
    *   The component-based architecture allows for adding new features or modifying existing ones in isolation.
    *   The `ApiService` decouples UI components from direct API knowledge, making it easier to adapt to API changes.
    *   Stateless components where possible, relying on props and state management solutions.

## 10. Deployment Considerations

*   **Hosting:** Vercel is the recommended platform for Next.js applications, offering seamless integration and CI/CD. Other Node.js compatible platforms can also be used.
*   **Environment Variables:** Critical for managing Google OAuth client ID/secret, backend API base URL, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
*   **Build Process:** Standard Next.js build (`next build`).
*   **Monitoring:** Basic frontend monitoring for errors (e.g., Sentry) should be considered.

## 11. API Contract Definition (Frontend Expectation)

The frontend expects the backend to expose the following API endpoints, as detailed in the feature specification:

*   `GET /api/workflow/status`: Fetches current workflow status and metrics.
*   `POST /api/workflow/activate`: Activates the sync workflow.
*   `POST /api/workflow/deactivate`: Deactivates the sync workflow.

All endpoints are expected to be authenticated and return JSON responses. Refer to [`Frontend_Dashboard_overview.md`](../../specs/Frontend_Dashboard_overview.md#8-api-design-frontend-perspective---expected-backend-endpoints) for detailed request/response structures.