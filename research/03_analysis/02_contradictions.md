# Contradictions or Conflicting Information

This document will list any conflicting information or contradictions found across different sources during the research. It will also note any discrepancies between documented best practices and common community implementations if observed.

Based on the initial data collection, there are no direct, stark contradictions in best practices or API functionalities. However, some areas present choices or require careful attention to ensure up-to-date information is used:

1.  **API Rate Limit Specifics (Potential for Outdated Information):**
    *   **Observation:** While the *principle* of rate limits and the need for exponential backoff is consistent, specific numerical values for quotas (e.g., "requests per 100 seconds") found in older Stack Overflow posts or community articles might be outdated.
    *   **Resolution:** The official Google API documentation ([`https://developers.google.com/sheets/api/limits`](https://developers.google.com/sheets/api/limits) and equivalent for People API) is always the definitive source for current quota numbers. This isn't a contradiction in the API's behavior, but a caution against relying on non-official or dated figures.
    *   **Status:** Not a true contradiction, but an area requiring diligence.

2.  **Change Detection in Google Sheets (Multiple Approaches, Not Contradictions):**
    *   **Observation:** Several methods exist for detecting changes in Google Sheets (polling, Apps Script webhooks, Drive API push notifications). These are different strategies, not contradictory information about a single method.
    *   **Resolution:** The "best" method depends on project requirements (real-time needs, complexity tolerance, API quota). The research outlines pros and cons for each.
    *   **Status:** Different valid approaches, selection depends on context.

3.  **`NextAuth.js` v3 vs. v4/v5 (Auth.js) Information:**
    *   **Observation:** Some older tutorials or Stack Overflow answers might refer to `NextAuth.js` v3 syntax or concepts (e.g., specific callback structures for refresh token rotation). `NextAuth.js` has evolved (now Auth.js, with v4 and v5 being significant updates).
    *   **Resolution:** While core OAuth concepts remain, implementation details within `NextAuth.js` might differ. Always refer to the latest official `NextAuth.js` (Auth.js) documentation for current syntax and best practices. The fundamental logic for calling Google's token endpoint for refresh, for example, remains the same.
    *   **Status:** Potential for confusion if mixing information from different library versions. Prioritize current official documentation.

4.  **Gmail API vs. People API for Contacts:**
    *   **Observation:** The term "Gmail API" was used in the initial goal regarding contacts. However, the actual management of Google Contacts (creating, updating, reading) is primarily done through the **Google People API**. The Gmail API is more for interacting with email messages, threads, labels, etc.
    *   **Resolution:** The research correctly focused on the People API for contact manipulation. This is a clarification rather than a contradiction.
    *   **Status:** Clarified. The project should use the People API for contact operations.

No significant contradictions in fundamental API behaviors or security best practices were identified. The main challenge is ensuring that implementation details are based on the latest official documentation for all involved services and libraries.