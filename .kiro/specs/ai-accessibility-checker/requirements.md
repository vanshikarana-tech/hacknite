# Requirements Document

## Introduction

The AI Accessibility Checker is a standalone web application that enables developers to audit websites and code for accessibility violations. Users can submit a URL or paste HTML/React code, receive an AI-powered WCAG compliance analysis with a scored breakdown, and generate accessible replacement code with a single click. The platform features a history dashboard, GitHub repository scanning, AI chat assistance, multi-format report export, and role-based severity classification. The system is composed of a Next.js 14 frontend hosted on Vercel and a separate Node.js/Express backend handling browser automation, AI calls, and GitHub API interactions.

## Glossary

- **Frontend**: The Next.js 14 (App Router) + TypeScript application served to the user's browser, hosted on Vercel.
- **Backend**: The Node.js/Express service responsible for Playwright automation, OpenAI GPT-4o API calls, GitHub API interactions, and PDF/report generation.
- **Database**: PostgreSQL instance accessed via Prisma ORM, storing users, scans, issues, and reports.
- **Auth System**: NextAuth.js session management supporting email/password and Google/GitHub OAuth providers.
- **AI Engine**: OpenAI GPT-4o (vision + text completion) used for visual analysis, textual analysis, fix generation, and chat responses.
- **Playwright Service**: Playwright running inside the Backend, used to load URLs, capture screenshots, and extract live DOM snapshots.
- **Monaco Editor**: The Monaco Diff Editor embedded in the Frontend for before/after code comparison.
- **GitHub Scanner**: The Backend component that fetches repository file contents via the GitHub REST API without cloning.
- **Accessibility Score**: An integer value between 0 and 100 representing the overall WCAG compliance level of a scanned artifact.
- **WCAG Principle**: One of the four top-level WCAG 2.1 categories: Perceivable, Operable, Understandable, Robust.
- **Issue**: A discrete accessibility violation identified during a scan, assigned a severity level and WCAG criterion reference.
- **Severity Level**: A classification of an Issue as Critical, High, Medium, or Low based on user impact.
- **Scan**: A single analysis run initiated by a user against a URL, code snippet, or GitHub repository.
- **Report**: A downloadable artifact derived from a completed Scan, available in PDF, JSON, CSV, or Markdown format.
- **One-click Fix**: The action that invokes the AI Engine to produce accessible replacement HTML or React code for a selected Issue.
- **Chat Assistant**: The AI-powered conversational interface that explains WCAG violations and remediation guidance.
- **History Dashboard**: The authenticated per-user view listing all past Scans stored in the Database.
- **DOM Inspector**: The Frontend component that renders a webpage inside an iframe overlay and highlights Issue locations visually.

---

## Requirements

### Requirement 1: URL-based Scan Input

**User Story:** As a developer, I want to submit a URL for accessibility analysis, so that I can audit any live website without copying its source code.

#### Acceptance Criteria

1. THE Frontend SHALL provide a URL input field that accepts strings beginning with `http://` or `https://`.
2. WHEN a user submits a URL, THE Frontend SHALL send the URL to the Backend scan endpoint via an authenticated HTTP POST request.
3. WHEN the Backend receives a URL scan request, THE Playwright Service SHALL navigate to the URL, capture a full-page screenshot, and extract the rendered DOM within 30 seconds.
4. IF the Playwright Service cannot load the URL within 30 seconds, THEN THE Backend SHALL return an error response with HTTP status 422 and a human-readable message identifying the failure reason.
5. IF the submitted URL does not begin with `http://` or `https://`, THEN THE Frontend SHALL display an inline validation error before sending the request to the Backend.

---

### Requirement 2: Code Snippet Input

**User Story:** As a developer, I want to paste HTML or React code directly into the tool, so that I can audit code under development before it is deployed.

#### Acceptance Criteria

1. THE Frontend SHALL provide a code editor input that accepts raw HTML and JSX/TSX code snippets up to 500 KB.
2. WHEN a user submits a code snippet, THE Frontend SHALL send the raw code to the Backend scan endpoint via an authenticated HTTP POST request.
3. WHEN the Backend receives a code snippet scan request, THE AI Engine SHALL analyze the code for WCAG violations without invoking the Playwright Service.
4. IF the submitted code snippet exceeds 500 KB, THEN THE Frontend SHALL display a validation error and prevent submission.

---

### Requirement 3: Screenshot-based Visual Analysis

**User Story:** As a developer, I want the tool to visually analyze a rendered webpage screenshot, so that I can detect visual accessibility issues that are not apparent from source code alone.

#### Acceptance Criteria

1. WHEN a URL scan completes screenshot capture, THE Backend SHALL submit the captured screenshot and rendered DOM to the AI Engine for visual accessibility analysis.
2. WHEN the AI Engine processes a screenshot, THE AI Engine SHALL identify visual Issues including insufficient color contrast, missing focus indicators, and images lacking text alternatives.
3. THE Backend SHALL associate each visually identified Issue with the corresponding DOM element selector where determinable.
4. WHEN visual analysis is complete, THE Backend SHALL merge visually identified Issues with statically identified Issues before returning the combined result to the Frontend.

---

### Requirement 4: Accessibility Score and WCAG Principle Breakdown

**User Story:** As a developer, I want to see an overall accessibility score and a breakdown by WCAG principle, so that I can prioritize remediation efforts.

#### Acceptance Criteria

1. WHEN a Scan completes, THE Backend SHALL compute an Accessibility Score as an integer between 0 and 100 using a weighted formula that penalizes Critical Issues by 10 points, High Issues by 5 points, Medium Issues by 2 points, and Low Issues by 1 point, floored at 0.
2. WHEN a Scan completes, THE Backend SHALL compute a sub-score for each WCAG Principle (Perceivable, Operable, Understandable, Robust) using the same weighted penalty formula applied only to Issues belonging to that principle.
3. WHEN a Scan result is returned to the Frontend, THE Frontend SHALL display the Accessibility Score prominently as a numeric value and a color-coded circular gauge (red for 0–49, amber for 50–74, green for 75–100).
4. THE Frontend SHALL display the four WCAG Principle sub-scores in a categorized breakdown panel adjacent to the overall score.
5. IF a Scan produces zero Issues, THEN THE Backend SHALL return an Accessibility Score of 100.

---

### Requirement 5: Issue List with Severity Classification

**User Story:** As a developer, I want each accessibility issue labeled with a severity level, so that I can address the most impactful problems first.

#### Acceptance Criteria

1. WHEN a Scan completes, THE Backend SHALL assign each Issue a Severity Level of Critical, High, Medium, or Low based on WCAG 2.1 success criterion level and user impact.
2. THE Frontend SHALL display all Issues in a filterable list, grouped by Severity Level in descending order (Critical first, Low last).
3. WHEN a user applies a severity filter, THE Frontend SHALL update the Issue list to display only Issues matching the selected Severity Level without reloading the page.
4. THE Frontend SHALL display each Issue with its WCAG criterion reference code, a plain-language description, the affected DOM element selector or line number, and its Severity Level badge.
5. WHEN a user selects an Issue from the list, THE Frontend SHALL scroll to and highlight the corresponding entry in the DOM Inspector overlay.

---

### Requirement 6: Live DOM Inspector

**User Story:** As a developer, I want to see accessibility issues highlighted directly on the rendered webpage, so that I can understand exactly which elements are affected.

#### Acceptance Criteria

1. WHEN a URL scan result is loaded in the Frontend, THE DOM Inspector SHALL render the scanned webpage inside a sandboxed iframe.
2. THE DOM Inspector SHALL overlay color-coded highlight markers on DOM elements corresponding to identified Issues, using red for Critical, orange for High, yellow for Medium, and blue for Low.
3. WHEN a user hovers over a highlight marker, THE DOM Inspector SHALL display a tooltip containing the Issue description and WCAG criterion reference.
4. WHEN a user clicks a highlight marker, THE Frontend SHALL open the Issue detail panel for the selected Issue.
5. THE DOM Inspector SHALL be available only for URL-based Scans where a rendered DOM snapshot was captured by the Playwright Service.

---

### Requirement 7: One-click AI Fix

**User Story:** As a developer, I want to generate accessible replacement code for an issue with one click, so that I can remediate violations without writing code manually.

#### Acceptance Criteria

1. THE Frontend SHALL display a "Fix with AI" button for each Issue in the Issue list.
2. WHEN a user clicks "Fix with AI" for an Issue, THE Frontend SHALL send the Issue details and the original code context to the Backend fix endpoint.
3. WHEN the Backend receives a fix request, THE AI Engine SHALL generate accessible replacement HTML or React/JSX code that resolves the specified Issue.
4. WHEN the AI Engine returns a fix, THE Frontend SHALL display the original code and the generated fix side-by-side in the Monaco Editor configured in diff view.
5. THE Frontend SHALL provide "Apply Fix" and "Discard" actions within the diff view.
6. WHEN a user clicks "Apply Fix", THE Frontend SHALL replace the original code snippet in the active session with the generated fix code.
7. IF the AI Engine fails to generate a fix within 30 seconds, THEN THE Backend SHALL return an error response and THE Frontend SHALL display a retry option.

---

### Requirement 8: AI Chat Assistant

**User Story:** As a developer, I want to ask the AI assistant questions about specific issues, so that I can understand the WCAG violation in depth and learn how to prevent it in the future.

#### Acceptance Criteria

1. THE Frontend SHALL provide a Chat Assistant panel accessible from the Issue detail view.
2. WHEN a user opens the Chat Assistant for an Issue, THE Frontend SHALL pre-populate the chat context with the Issue's WCAG criterion, description, and affected code snippet.
3. WHEN a user submits a message in the Chat Assistant, THE Frontend SHALL send the message and the full conversation history to the Backend chat endpoint.
4. WHEN the Backend receives a chat request, THE AI Engine SHALL generate a response explaining WCAG compliance requirements and remediation guidance relevant to the conversation context.
5. THE Frontend SHALL render the AI Engine's response in the Chat Assistant panel within 10 seconds of submission under normal load.
6. THE Chat Assistant SHALL maintain conversation history within the active browser session.

---

### Requirement 9: GitHub Repository Scanner

**User Story:** As a developer, I want to scan an entire GitHub repository for accessibility issues, so that I can audit my codebase without analyzing files individually.

#### Acceptance Criteria

1. THE Frontend SHALL provide a GitHub repository URL input field within the scan interface.
2. WHEN a user submits a GitHub repository URL, THE Backend SHALL use the GitHub REST API to list and fetch HTML and JSX/TSX files within the repository without cloning the repository locally.
3. THE GitHub Scanner SHALL process files with extensions `.html`, `.jsx`, `.tsx`, and `.js` that contain JSX syntax.
4. WHEN the GitHub Scanner fetches repository files, THE Backend SHALL respect the GitHub API rate limit by spacing requests and honoring `Retry-After` headers.
5. WHEN the GitHub Scanner completes file retrieval, THE AI Engine SHALL analyze each file's content for WCAG violations.
6. WHEN the repository scan analysis is complete, THE Backend SHALL aggregate all Issues by file path and return the combined result to the Frontend.
7. IF the repository contains more than 200 eligible files, THEN THE Backend SHALL limit analysis to the first 200 files in alphabetical order and notify the Frontend of the truncation.
8. IF the GitHub API returns a 404 response for the provided repository URL, THEN THE Backend SHALL return an error response indicating the repository was not found or is private.

---

### Requirement 10: Before/After Code Diff View

**User Story:** As a developer, I want to see the exact changes the AI suggests in a diff view, so that I can review and understand each modification before applying it.

#### Acceptance Criteria

1. THE Frontend SHALL embed the Monaco Editor in diff mode for displaying code changes.
2. WHEN a One-click Fix is generated, THE Monaco Editor SHALL display the original code in the left pane and the AI-generated fix in the right pane with line-level diff highlighting.
3. THE Monaco Editor SHALL support syntax highlighting for HTML, JSX, and TSX in both diff panes.
4. THE Frontend SHALL display the Monaco Editor diff view in a modal or side panel that does not obscure the Issue list.
5. WHEN a user navigates away from the diff view without applying the fix, THE Frontend SHALL retain the generated fix in session state until the user explicitly discards it or applies it.

---

### Requirement 11: Report Export

**User Story:** As a developer, I want to export the scan results in multiple formats, so that I can share findings with my team or integrate them into other tools.

#### Acceptance Criteria

1. THE Frontend SHALL provide export options for PDF, JSON, CSV, and Markdown formats on any completed Scan result page.
2. WHEN a user requests a PDF export, THE Backend SHALL generate a PDF document containing the Accessibility Score, WCAG Principle sub-scores, and the full Issue list with descriptions and severity levels.
3. WHEN a user requests a JSON export, THE Backend SHALL return a structured JSON document containing all Scan metadata and Issue records.
4. WHEN a user requests a CSV export, THE Backend SHALL return a UTF-8 encoded CSV file with one row per Issue, including columns for file path or URL, WCAG criterion, description, severity, and affected element selector.
5. WHEN a user requests a Markdown export, THE Backend SHALL return a Markdown document formatted for direct use in a GitHub issue or pull request description.
6. WHEN an export is generated, THE Frontend SHALL trigger a file download in the user's browser with an appropriate filename containing the scan ID and export format extension.

---

### Requirement 12: History Dashboard

**User Story:** As an authenticated developer, I want to view my past scans in a dashboard, so that I can track improvements over time and revisit previous results.

#### Acceptance Criteria

1. WHILE a user is authenticated, THE Frontend SHALL display a History Dashboard listing all Scans associated with the authenticated user's account.
2. THE History Dashboard SHALL display each Scan with its target URL or repository name, scan timestamp, Accessibility Score, total Issue count, and scan type (URL, code snippet, or repository).
3. WHEN a user clicks a Scan entry in the History Dashboard, THE Frontend SHALL load the full Scan result including the Issue list and score breakdown.
4. THE History Dashboard SHALL support pagination displaying 20 Scans per page.
5. THE History Dashboard SHALL provide a search field that filters Scans by target URL or repository name.
6. WHEN a user deletes a Scan from the History Dashboard, THE Database SHALL permanently remove the Scan record and all associated Issue records.
7. IF a user is not authenticated, THEN THE Frontend SHALL redirect the user to the login page when the user navigates to the History Dashboard.

---

### Requirement 13: User Authentication

**User Story:** As a developer, I want to sign in with my email or existing GitHub/Google account, so that I can save scan history without managing a new password.

#### Acceptance Criteria

1. THE Auth System SHALL support user registration and login via email and password.
2. THE Auth System SHALL support OAuth login via Google and GitHub providers.
3. WHEN a user successfully authenticates, THE Auth System SHALL create a session token and store it as an HTTP-only secure cookie.
4. WHEN a user's session token expires, THE Frontend SHALL redirect the user to the login page and display a session expiry message.
5. IF a user attempts to access a protected route without a valid session, THEN THE Frontend SHALL redirect the user to the login page.
6. THE Auth System SHALL hash all stored passwords using bcrypt with a minimum cost factor of 12.

---

### Requirement 14: Data Persistence

**User Story:** As a developer, I want my scan results and history stored reliably, so that I can access previous analyses at any time.

#### Acceptance Criteria

1. WHEN a Scan completes successfully, THE Database SHALL persist the Scan record including user ID, target identifier, scan type, Accessibility Score, WCAG Principle sub-scores, and timestamp.
2. THE Database SHALL persist each Issue associated with a Scan, including WCAG criterion reference, description, affected element selector, severity level, and WCAG Principle.
3. WHEN an AI-generated fix is applied by a user, THE Database SHALL update the associated Issue record to record the applied fix code and a resolved status.
4. THE Database SHALL enforce referential integrity such that deleting a Scan record cascades to delete all associated Issue records.
5. THE Backend SHALL use Prisma ORM for all Database interactions and SHALL NOT execute raw SQL queries.

---

### Requirement 15: Attractive and Responsive UI

**User Story:** As a developer, I want a visually engaging and responsive interface, so that the tool is pleasant to use across different screen sizes and devices.

#### Acceptance Criteria

1. THE Frontend SHALL implement all styling using Tailwind CSS utility classes.
2. THE Frontend SHALL be fully responsive and usable on viewport widths from 320px to 2560px.
3. THE Frontend SHALL support a dark mode and a light mode, toggled by user preference and persisting the preference in localStorage.
4. THE Frontend SHALL display skeleton loading states for all asynchronous data-fetching operations exceeding 300ms.
5. THE Frontend SHALL use smooth CSS transitions (duration 150–300ms) for interactive element state changes including hover, focus, and modal open/close.
6. THE Frontend SHALL conform to WCAG 2.1 AA color contrast requirements for all text and interactive elements.

---

### Requirement 16: Docker and CI/CD Support

**User Story:** As a developer, I want the project to include Docker configuration and CI pipelines, so that I can run it locally and deploy it reliably.

#### Acceptance Criteria

1. THE project SHALL include a `Dockerfile` for the Backend service that produces a production-ready container image.
2. THE project SHALL include a `docker-compose.yml` file that orchestrates the Backend service, the PostgreSQL Database, and a local development proxy together.
3. THE project SHALL include a GitHub Actions workflow file that runs linting, type-checking, and unit tests on every pull request targeting the main branch.
4. THE project SHALL include a `vercel.json` configuration file that defines routing and environment variable references for Frontend deployment to Vercel.
5. WHERE a Docker environment is active, THE Backend SHALL read all secrets and configuration values from environment variables defined in a `.env` file and SHALL NOT hard-code any credentials.

---

### Requirement 17: Security and Rate Limiting

**User Story:** As a platform operator, I want the API protected against abuse, so that AI and browser automation costs remain under control.

#### Acceptance Criteria

1. THE Backend SHALL enforce a rate limit of 20 scan requests per authenticated user per hour.
2. THE Backend SHALL enforce a rate limit of 5 scan requests per IP address per hour for unauthenticated requests.
3. WHEN a rate limit is exceeded, THE Backend SHALL return HTTP status 429 and a JSON response indicating the limit, the current count, and the time in seconds until the limit resets.
4. THE Backend SHALL validate and sanitize all URL inputs to prevent Server-Side Request Forgery (SSRF) attacks by rejecting requests targeting private IP ranges (RFC 1918) and localhost.
5. THE Backend SHALL store the OpenAI API key and GitHub API token exclusively in server-side environment variables and SHALL NOT expose these values to the Frontend or include them in any API response.
6. THE Frontend SHALL include CSRF protection on all authenticated form submissions using NextAuth.js built-in CSRF token mechanisms.
