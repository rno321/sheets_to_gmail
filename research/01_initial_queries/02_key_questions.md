# Key Research Questions

Based on the defined scope, the following key questions will guide the initial research:

## 1. Google Sheets API Integration
    a. What are the specific OAuth 2.0 scopes required to read data from Google Sheets using the Google Sheets API v4?
    b. How can a Next.js backend application (TypeScript) authenticate with the Google Sheets API using OAuth 2.0, particularly for server-to-server interactions or on behalf of a user?
    c. What are the most efficient methods to detect new or updated rows in a Google Sheet? (e.g., polling, webhooks if available, reading entire sheet and diffing). What are the pros and cons of each in a Next.js context?
    d. What are the common data formats returned by the Sheets API for cell values, and how should they be parsed and validated in TypeScript?
    e. What are the Google Sheets API rate limits and quotas? How can these be managed to prevent service disruption?
    f. What are best practices for error handling when interacting with the Google Sheets API (e.g., network errors, permission issues, API errors)?

## 2. Gmail API (Google People API) Integration for Contact Management
    a. What are the specific OAuth 2.0 scopes required to create and manage contacts via the Google People API?
    b. How can a Next.js backend application (TypeScript) authenticate with the Google People API using OAuth 2.0?
    c. What is the standard procedure and data structure for creating a new contact using the People API? (Provide example request body).
    d. How can the People API be used to check for existing contacts to avoid duplicates before creating a new one? What are effective strategies?
    e. What are the Google People API rate limits and quotas? How can these be managed?
    f. What are best practices for error handling when interacting with the People API?

## 3. Google Single Sign-On (SSO) with Next.js
    a. What are the recommended libraries or patterns (e.g., NextAuth.js) for implementing Google SSO in a Next.js (TypeScript) application for both frontend authentication and backend API authorization?
    b. How should OAuth 2.0 access tokens and refresh tokens be securely managed (stored, refreshed, used) in a Next.js application to authorize backend API calls to Google Sheets and People API?
    c. What is the process for requesting and combining multiple API scopes (Sheets, People API, basic profile) during the Google SSO flow?
    d. What are common challenges and solutions when integrating Google SSO in a Next.js environment, particularly regarding server-side rendering or API routes?

## 4. Next.js Backend Workflow Design
    a. What are suitable architectural patterns for implementing the synchronization workflow as a backend process in Next.js (e.g., API routes triggered by a scheduler, dedicated serverless functions)?
    b. How can the workflow be reliably scheduled or triggered? (e.g., external cron job services calling an API endpoint, internal scheduling within Next.js if feasible, or event-driven triggers from Google if available).
    c. What are effective strategies for managing the state of the workflow, such as tracking the last processed row in the Google Sheet to ensure data consistency and avoid reprocessing?
    d. What are best practices for logging workflow activity, errors, and metrics in a Next.js backend?

## 5. Next.js Frontend Dashboard
    a. How can the frontend dashboard securely communicate with the backend API routes to fetch workflow metrics (e.g., number of contacts synced, last sync time, error counts)?
    b. What are secure methods for implementing controls (e.g., buttons) on the dashboard to activate or deactivate the backend synchronization workflow?
    c. How can user authentication status (via Google SSO) be managed on the frontend to control access to the dashboard and its features?

## 6. General Feasibility, Best Practices, and Challenges
    a. What are the primary technical challenges anticipated for this type of integration (Sheets -> Gmail contacts via Next.js/TypeScript)?
    b. What are overall best practices for building robust, secure, and maintainable API integrations with Google services?
    c. Are there any specific security vulnerabilities to be aware of when handling Google API credentials, user data, and contact information in a Next.js application? How can they be mitigated?
    d. What are considerations for data privacy and user consent when accessing and transferring contact data between Google services?
    e. How can the application handle potential schema changes in the Google Sheet (e.g., new columns, reordered columns) gracefully?
    f. What are the limitations of using Next.js as a backend for a continuously running or frequently scheduled workflow task compared to other backend technologies?