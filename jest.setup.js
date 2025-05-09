// jest.setup.js
// Optional: configure or set up a testing framework before each test.
// If you delete this file, remove `setupFilesAfterEnv` from `jest.config.js`

// Mock environment variables for testing
process.env.GOOGLE_SHEET_ID = "test_sheet_id";
process.env.GOOGLE_SHEET_TAB_NAME = "TestSheet1";
process.env.GOOGLE_SHEET_RANGE = "A:E";
process.env.COLUMN_MAPPINGS = JSON.stringify([
  { sheetColumn: "Name", contactField: "names[0].givenName" },
  { sheetColumn: "Email", contactField: "emailAddresses[0].value", isIdentifier: true },
  { sheetColumn: "Phone", contactField: "phoneNumbers[0].value" },
]);
process.env.POLLING_INTERVAL_MINUTES = "1"; // Test with a small interval
process.env.API_RETRY_LIMIT = "1";
process.env.GOOGLE_OAUTH_CLIENT_ID = "test_google_oauth_client_id";
process.env.GOOGLE_OAUTH_CLIENT_SECRET = "test_google_oauth_client_secret";
process.env.NEXTAUTH_SECRET = "test_nextauth_secret";

// Used for __tests__/testing-library.js
// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'