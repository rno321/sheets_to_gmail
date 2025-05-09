# Test Plan: Backend Contact Sync Workflow

**Version:** 1.0
**Date:** 2025-05-09
**Author:** Roo (Spec-To-TestPlan Converter AI)

## 1. Introduction

### 1.1. Purpose
This document outlines the test plan for the **Backend Contact Sync Workflow** feature. It details the scope, strategy, resources, and test cases required to ensure the feature meets the specified requirements and quality standards. This plan supports :AcceptanceTestPlanning.

### 1.2. Feature Under Test
The Backend Contact Sync Workflow involves a backend process that monitors a specified Google Sheet for new or updated contact entries. When a change is detected, the system extracts the relevant contact details and uses the Google People API to add or update this contact in the user's Gmail contacts.

### 1.3. References
*   Feature Overview Specification: [`docs/specs/Backend_Contact_Sync_Workflow_overview.md`](../../docs/specs/Backend_Contact_Sync_Workflow_overview.md)
*   Module Architecture: [`docs/architecture/BackendContactSyncModule_architecture.md`](../../docs/architecture/BackendContactSyncModule_architecture.md)
*   Project Blueprint: [`MyProject_Blueprint.md`](../../MyProject_Blueprint.md)

## 2. Test Scope

### 2.1. In Scope
Based on the Feature Overview Specification ([`docs/specs/Backend_Contact_Sync_Workflow_overview.md:78`](../../docs/specs/Backend_Contact_Sync_Workflow_overview.md:78)):
*   Backend workflow logic for monitoring a single, pre-configured Google Sheet.
*   Extraction of contact data from specified columns.
*   Secure authentication with Google Sheets and Google People APIs using OAuth 2.0 (`NextAuth.js`).
*   Creation of new contacts in Gmail.
*   Updating of existing contacts in Gmail based on a unique identifier.
*   Robust error handling, including retries with exponential backoff.
*   Comprehensive logging of sync operations, errors, and state changes.
*   Secure management and refreshing of OAuth tokens.
*   Implementation in TypeScript within a Next.js backend environment.
*   Internal mechanism/API endpoints to enable/disable the workflow and query its status.
*   Handling of common contact fields (name, email, phone).
*   Idempotent operations.
*   Data validation for critical fields from the sheet.

### 2.2. Out of Scope
Based on the Feature Overview Specification ([`docs/specs/Backend_Contact_Sync_Workflow_overview.md:93`](../../docs/specs/Backend_Contact_Sync_Workflow_overview.md:93)):
*   Frontend UI dashboard.
*   User interface for runtime configuration of Sheet ID or column mappings.
*   Real-time, push-based notifications from Google Sheets (polling is in scope).
*   Synchronization or deletion of contacts in Gmail based on row deletion in the Google Sheet.
*   Two-way synchronization.
*   Handling of highly complex or numerous custom fields beyond standard mappings.
*   Advanced conflict resolution beyond "last update from sheet wins".
*   Direct user management or multi-tenant support within this specific workflow (assumes single authenticated context per `NextAuth.js` session or service account).
*   The Google App Verification process itself.

## 3. Test Strategy

A comprehensive :TestStrategyDefinition is adopted to ensure full :TestCoverageConsiderations.

### 3.1. Testing Levels/Types

*   **Unit Testing:** Individual components (e.g., `DataProcessor`, `GoogleSheetReader`, `GoogleContactsManager` methods) will be tested in isolation.
    *   Focus: Logic correctness, boundary conditions, error handling within each unit.
*   **Integration Testing:** Interactions between components will be tested (e.g., `SheetMonitor` with `GoogleSheetReader`, `DataProcessor` with `GoogleContactsManager`).
    *   Focus: Data flow, interface compatibility, correct interaction sequences.
*   **API Testing:** The Next.js API endpoints (`/api/workflow/contact-sync/*`) will be tested directly.
    *   Focus: Request/response correctness, authentication, input validation, status codes, error handling.
*   **End-to-End (E2E) Testing (Conceptual for Backend):** Simulates the entire workflow from a sheet change to a contact update in Gmail. This will involve setting up a test sheet, triggering the sync, and verifying the outcome in a test Gmail account.
    *   Focus: Overall workflow integrity, interaction with actual Google services.
*   **Security Testing:**
    *   Focus: Secure handling of OAuth tokens, API key management (if applicable outside OAuth), protection against common vulnerabilities related to API interactions, input validation for security.
*   **Performance Testing (Basic):**
    *   Focus: Response time of API endpoints, processing time for a batch of contacts (e.g., 10, 50, 100 contacts), behavior under sustained polling.
*   **Reliability Testing:**
    *   Focus: System behavior during API failures (e.g., Google services unavailable), retry mechanism effectiveness, recovery from transient errors, long-running stability of the polling mechanism.
*   **Configuration Testing:**
    *   Focus: Verify the system correctly uses externalized configurations (Sheet ID, ranges, column mappings, polling interval). Test behavior with invalid or missing configurations.

### 3.2. Test Approach
*   **Automated Testing:** Unit, Integration, and API tests will be automated using frameworks like Jest and Supertest (or similar).
*   **Manual Testing:** E2E tests, some specific security checks, and usability aspects of API responses might require manual execution and verification initially.
*   **Mocking:** External dependencies like Google APIs will be mocked for unit and some integration tests to ensure test reliability and speed. `NextAuth.js` interactions will also be mocked where appropriate.
*   **Real Service Testing:** Integration and E2E tests will also be performed against actual (test instances of) Google services.

### 3.3. Test Environment Requirements
*   **Development Environment:** Local Next.js setup with mocked Google services.
*   **Testing/Staging Environment:**
    *   A dedicated Next.js backend deployment.
    *   A configured Google Cloud Platform (GCP) project with:
        *   Google Sheets API enabled.
        *   Google People API enabled.
        *   OAuth 2.0 credentials (client ID, client secret) for testing, configured with appropriate redirect URIs for `NextAuth.js`.
    *   A dedicated test Google Account with:
        *   A test Google Sheet for input, with various contact data scenarios.
        *   Access to Gmail contacts for verification.
    *   Mechanism to view application logs.
    *   Tools for API testing (e.g., Postman, curl, or automated test scripts).

### 3.4. Test Data Requirements
*   **Google Sheet Data:**
    *   Sheet with valid new contact entries (various fields: name, email, phone, address).
    *   Sheet with contact entries for updating existing Gmail contacts.
    *   Sheet with entries having minimal required data (e.g., only name and email).
    *   Sheet with entries having all supported fields populated.
    *   Sheet with entries containing special characters, different languages (if supported).
    *   Sheet with entries having invalid data (e.g., malformed email, invalid phone format).
    *   Sheet with entries missing critical data (e.g., no email for a new contact).
    *   Sheet with duplicate entries (to test idempotency).
    *   Empty sheet.
    *   Sheet with a large number of contacts (e.g., 100+) for basic performance/scalability checks.
    *   Sheet with data in columns not matching the configured mapping.
*   **Gmail Contacts Data:**
    *   Gmail account with no existing contacts.
    *   Gmail account with pre-existing contacts (some matching sheet data, some not).
*   **Configuration Data:**
    *   Valid configuration (Sheet ID, tab, range, column mappings, polling interval).
    *   Invalid Sheet ID, tab, or range.
    *   Incorrect or incomplete column mappings.
    *   Very short and very long polling intervals.

### 3.5. Entry/Exit Criteria
*   **Entry Criteria:**
    *   Feature development is complete and deployed to the test environment.
    *   Relevant architecture and specification documents are available.
    *   Test environment is set up and verified.
    *   Unit tests for key components are passing.
*   **Exit Criteria:**
    *   All planned test cases are executed.
    *   A defined percentage of test cases passed (e.g., 100% for critical, 95% for major).
    *   No outstanding critical or major defects.
    *   Test summary report is generated and reviewed.

### 3.6. Risks and Mitigation
*   **Risk:** Test Google Account API quota limitations.
    *   **Mitigation:** Use a dedicated test account, monitor quota usage, design tests to be efficient with API calls.
*   **Risk:** Flakiness in tests due to external Google API dependencies.
    *   **Mitigation:** Extensive mocking for lower-level tests. For E2E, implement retries in test scripts if appropriate, clearly distinguish between application failure and environment/API issues.
*   **Risk:** Difficulty in setting up and maintaining complex E2E test scenarios.
    *   **Mitigation:** Automate setup/teardown of test data where possible. Focus on key E2E scenarios.
*   **Risk:** Changes in Google API behavior.
    *   **Mitigation:** Regularly review API documentation, have a small set of "canary" tests that run frequently against real APIs.

## 4. Test Cases

This section outlines the :TestCaseDesign. (P: Positive, N: Negative, B: Boundary)

### 4.1. Authentication and Authorization (`NextAuth.js` Integration)
*   **TC_AUTH_001 (P):** Verify successful OAuth 2.0 authentication with Google for Sheets API access.
*   **TC_AUTH_002 (P):** Verify successful OAuth 2.0 authentication with Google for People API access.
*   **TC_AUTH_003 (P):** Verify successful refresh of OAuth tokens for long-running processes.
*   **TC_AUTH_004 (N):** Verify system handles OAuth token expiry gracefully and attempts refresh.
*   **TC_AUTH_005 (N):** Verify system handles denied OAuth consent or insufficient permissions.
*   **TC_AUTH_006 (N):** Verify behavior when `NextAuth.js` session is missing or invalid for API calls requiring auth.

### 4.2. Configuration Management
*   **TC_CFG_001 (P):** Verify the system correctly loads and uses valid Google Sheet ID, tab name, and data range from configuration.
*   **TC_CFG_002 (P):** Verify the system correctly loads and uses valid column mappings for contact fields.
*   **TC_CFG_003 (P):** Verify the system uses the configured polling interval.
*   **TC_CFG_004 (N):** Verify system behavior with missing or invalid Sheet ID configuration (e.g., logs error, workflow inactive).
*   **TC_CFG_005 (N):** Verify system behavior with invalid column mapping configuration (e.g., logs error, skips problematic fields/rows).
*   **TC_CFG_006 (N):** Verify system behavior with missing critical configurations (e.g., API keys if not fully managed by NextAuth for some reason, though spec implies NextAuth handles it).

### 4.3. Sheet Monitoring and Polling (`SheetMonitor`)
*   **TC_POLL_001 (P):** Verify the polling mechanism starts when the workflow is activated.
*   **TC_POLL_002 (P):** Verify the polling mechanism stops when the workflow is deactivated.
*   **TC_POLL_003 (P):** Verify the poller correctly identifies new rows added to the sheet.
*   **TC_POLL_004 (P):** Verify the poller correctly identifies updated rows in the sheet (based on change detection strategy).
*   **TC_POLL_005 (P):** Verify the poller triggers data processing upon detecting changes.
*   **TC_POLL_006 (N):** Verify poller behavior when the configured sheet is empty.
*   **TC_POLL_007 (N):** Verify poller behavior when the sheet cannot be accessed (e.g., permissions revoked after initial setup).

### 4.4. Google Sheet Reading (`GoogleSheetReader`)
*   **TC_GSR_001 (P):** Verify successful data extraction from a configured Google Sheet with valid data.
*   **TC_GSR_002 (P):** Verify correct data extraction for all configured columns.
*   **TC_GSR_003 (N):** Verify handling of non-existent Sheet ID or tab name (API error from Google).
*   **TC_GSR_004 (N):** Verify handling of insufficient permissions to read the sheet (API error).
*   **TC_GSR_005 (N):** Verify handling of Google Sheets API rate limits (retry mechanism triggered).
*   **TC_GSR_006 (P):** Verify correct parsing of different data types from sheet (strings, numbers if applicable).
*   **TC_GSR_007 (B):** Verify reading from a sheet with a large number of columns (only configured ones should be processed).
*   **TC_GSR_008 (B):** Verify reading from a sheet with a large number of rows (within reasonable test limits).

### 4.5. Data Processing and Mapping (`DataProcessor`)
*   **TC_DP_001 (P):** Verify correct mapping of sheet columns to contact object fields as per configuration.
*   **TC_DP_002 (P):** Verify successful validation of critical fields (e.g., email present).
*   **TC_DP_003 (N):** Verify skipping of rows with missing critical data (e.g., email) and logging the issue.
*   **TC_DP_004 (N):** Verify handling of rows with malformed data for mapped fields (e.g., invalid email format) - log and skip or attempt partial sync based on rules.
*   **TC_DP_005 (P):** Verify correct handling of empty cells for non-critical fields.
*   **TC_DP_006 (P):** Verify data trimming (e.g., removing leading/trailing spaces) if specified.
*   **TC_DP_007 (B):** Verify processing of a row with all possible contact fields populated.
*   **TC_DP_008 (B):** Verify processing of a row with only the minimum required contact fields.

### 4.6. Google Contacts Management (`GoogleContactsManager` - Create, Update, Search)
*   **TC_GCM_001 (P):** Verify successful creation of a new contact in Gmail when no existing contact matches.
*   **TC_GCM_002 (P):** Verify all mapped fields are correctly populated for the new contact.
*   **TC_GCM_003 (P):** Verify successful update of an existing contact in Gmail when a matching contact (by email) is found.
*   **TC_GCM_004 (P):** Verify only changed fields are updated (if `updatePersonFields` is used effectively).
*   **TC_GCM_005 (P):** Verify search logic correctly identifies existing contacts using the unique identifier (email).
*   **TC_GCM_006 (N):** Verify handling of Google People API errors during contact creation (e.g., invalid data format for API, rate limits).
*   **TC_GCM_007 (N):** Verify handling of Google People API errors during contact update.
*   **TC_GCM_008 (N):** Verify handling of insufficient permissions for People API (create/update/search).
*   **TC_GCM_009 (P):** (Idempotency) Verify re-processing the same new contact sheet entry does not create duplicate Gmail contacts.
*   **TC_GCM_010 (P):** (Idempotency) Verify re-processing the same updated contact sheet entry does not lead to unintended multiple updates or errors.
*   **TC_GCM_011 (N):** Verify behavior when trying to create a contact that would be an exact duplicate if not for idempotency check.
*   **TC_GCM_012 (P):** Verify use of `etag` for updates if implemented for optimistic concurrency.

### 4.7. API Endpoints (Activate, Deactivate, Status)
*   **TC_API_001 (P):** `POST /api/workflow/contact-sync/activate` - Verify successful activation of the workflow.
*   **TC_API_002 (P):** `POST /api/workflow/contact-sync/activate` - Verify response indicates success.
*   **TC_API_003 (N):** `POST /api/workflow/contact-sync/activate` - Verify behavior if workflow is already active.
*   **TC_API_004 (P):** `POST /api/workflow/contact-sync/deactivate` - Verify successful deactivation of the workflow.
*   **TC_API_005 (P):** `POST /api/workflow/contact-sync/deactivate` - Verify response indicates success.
*   **TC_API_006 (N):** `POST /api/workflow/contact-sync/deactivate` - Verify behavior if workflow is already inactive.
*   **TC_API_007 (P):** `GET /api/workflow/contact-sync/status` - Verify successful retrieval of status when workflow is active.
*   **TC_API_008 (P):** `GET /api/workflow/contact-sync/status` - Verify successful retrieval of status when workflow is inactive.
*   **TC_API_009 (P):** `GET /api/workflow/contact-sync/status` - Verify response contains expected fields (status, lastSyncTimestamp, contactsProcessedLastRun, errorCount).
*   **TC_API_010 (N):** Verify API endpoints require proper authentication/authorization if applicable (though spec implies internal control, this should be confirmed).

### 4.8. Error Handling and Retries
*   **TC_ERR_001 (P):** Verify retry mechanism (e.g., exponential backoff) is triggered for transient Google API errors (e.g., 5xx errors, rate limits).
*   **TC_ERR_002 (P):** Verify successful operation after a few retries.
*   **TC_ERR_003 (N):** Verify workflow behavior after maximum retry attempts are exhausted for a persistent API error (e.g., logs error, potentially stops or reports critical failure).
*   **TC_ERR_004 (N):** Verify handling of authentication failures with Google APIs (e.g., invalid/revoked tokens not refreshable).
*   **TC_ERR_005 (N):** Verify handling of network connectivity issues to Google services.
*   **TC_ERR_006 (P):** Verify specific error codes from Google APIs are parsed and logged meaningfully.
*   **TC_ERR_007 (N):** Verify handling of unexpected errors or exceptions within the workflow logic (graceful failure, logging).
*   **TC_ERR_008 (N):** Verify that a failure in processing one contact row does not stop the processing of subsequent valid rows in a batch (if applicable).

### 4.9. Logging
*   **TC_LOG_001 (P):** Verify workflow start/stop events are logged.
*   **TC_LOG_002 (P):** Verify sheet polling attempts and outcomes (data found/not found) are logged.
*   **TC_LOG_003 (P):** Verify successful contact creation/update operations are logged with relevant identifiers.
*   **TC_LOG_004 (P):** Verify errors encountered (API errors, data validation errors, internal errors) are logged with sufficient detail (timestamp, error message, context).
*   **TC_LOG_005 (P):** Verify changes in workflow state (active/inactive) triggered by API calls are logged.
*   **TC_LOG_006 (P):** Verify log levels are used appropriately (e.g., INFO, ERROR, DEBUG).

### 4.10. Security (Basic Checks related to Spec)
*   **TC_SEC_001 (P):** Verify communication with Google APIs uses HTTPS. (Observation)
*   **TC_SEC_002 (P):** Verify OAuth tokens are not logged directly in plaintext in standard operational logs. (Observation)
*   **TC_SEC_003 (N):** Test API endpoints for basic vulnerabilities like improper input validation if they take parameters (though current spec implies simple trigger APIs).

### 4.11. Performance (Basic Checks)
*   **TC_PERF_001 (P):** Measure time taken to process a small batch of new contacts (e.g., 10) from sheet to Gmail.
*   **TC_PERF_002 (P):** Measure time taken to process a small batch of contact updates (e.g., 10).
*   **TC_PERF_003 (B):** Observe system resource usage (CPU, memory of Next.js process) during sustained polling over a short period (e.g., 30 minutes).
*   **TC_PERF_004 (P):** Check response time of status API endpoint under normal load.

### 4.12. Reliability (Basic Checks)
*   **TC_REL_001 (P):** Run the sync workflow for an extended period (e.g., 1 hour) with periodic sheet updates and verify continuous operation.
*   **TC_REL_002 (N):** Simulate transient Google API unavailability (e.g., using a proxy to block calls temporarily) and verify workflow recovers and processes pending changes once API is available.
*   **TC_REL_003 (P):** Verify that after a Next.js server restart (and workflow reactivation), the sync process correctly identifies pending changes from the sheet (handles state persistence or re-evaluation correctly).

**Total High-Level Test Cases Designed: 71**
*   Positive Tests (P): 43
*   Negative Tests (N): 24
*   Boundary Tests (B): 4

(Note: Some tests might have aspects of multiple types. The primary intent is captured.)

## 5. Requirements Traceability

This section ensures :RequirementsTraceability. Test cases are designed to cover the User Stories (US), Acceptance Criteria (AC), Functional Requirements (FR), and Non-Functional Requirements (NFR) outlined in the [`docs/specs/Backend_Contact_Sync_Workflow_overview.md`](../../docs/specs/Backend_Contact_Sync_Workflow_overview.md). A detailed traceability matrix can be created as a separate artifact if required, mapping each requirement to specific test case IDs. For example:
*   **AC1** (New contact creation) is covered by TC_GCM_001, TC_GCM_002.
*   **AC3** (OAuth 2.0) is covered by TC_AUTH_001 to TC_AUTH_006.
*   **FR7** (API error handling) is covered by TC_ERR_001 to TC_ERR_008, TC_GSR_003 to TC_GSR_005, TC_GCM_006 to TC_GCM_008.
*   **NFR1** (Security) is covered by TC_SEC_001 to TC_SEC_003, and implicitly by secure token handling in TC_AUTH tests.

## 6. Test Deliverables
*   **Test Plan:** This document.
*   **Test Cases:** Detailed within this document. (Further detailed test steps and expected results would be part of test execution artifacts).
*   **Test Data:** Descriptions in section 3.4. Actual test data sets to be prepared.
*   **Test Summary Report:** To be created after test execution, summarizing results, defects, and overall quality assessment.
*   **Defect Reports:** To be logged in a bug tracking system.

## 7. Test Team / Roles (Illustrative)
*   **Test Lead:** Responsible for overall test strategy, planning, and reporting.
*   **Test Engineers:** Responsible for test case design, execution, automation, and defect logging.
*   **Developers:** Responsible for unit testing, defect fixing, and supporting test environment setup.

---
This Test Plan provides a comprehensive framework for testing the Backend Contact Sync Workflow, ensuring its functionality, reliability, and security align with the project's requirements.