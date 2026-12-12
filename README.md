# Brief Lensing

**Turn vague client requests into structured, evidence-checked project briefs.**

Brief Lensing is a client-request intelligence application. It analyzes a client's original project request, extracts requirements, classifies their status, highlights supporting evidence, generates a project brief, and identifies information that needs clarification.

> **Project status:** Functional MVP under active development. Core analysis, reply confirmation, requirement navigation, theme switching, automated tests, and production builds have been verified. Some persistence and dashboard features remain on the roadmap.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Requirement Statuses](#requirement-statuses)
4. [Change History Types](#change-history-types)
5. [Technology Stack](#technology-stack)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Environment Configuration](#environment-configuration)
9. [Application Workflow](#application-workflow)
10. [API Reference](#api-reference)
11. [Storage and Persistence](#storage-and-persistence)
12. [Testing](#testing)
13. [Production Build](#production-build)
14. [Netlify Deployment](#netlify-deployment)
15. [Known Limitations and Roadmap](#known-limitations-and-roadmap)

---

## Overview

A typical client project request may contain confirmed requirements, vague statements, missing information, or contradictory details.

Brief Lensing helps organize that information before development begins.

The application currently provides:

- Structured requirement extraction.
- Requirement status classification.
- Generated project briefs.
- Deliverable checklists.
- Clarification questions.
- Verified evidence ranges from the original client text.
- Client reply processing and confirmation.
- Requirement change history.
- Saved briefs in the current browser.
- One-click Markdown export (copy or download a `.md` file).
- Quick-start example requests and a Ctrl/Cmd + Enter shortcut.
- Light and Dark themes.
- Installable web app manifest and app icon.

The analysis engine uses a rules-based architecture with structured validation.

**Current AI status:** No AI provider is connected to the active analysis pipeline. The API accepts the `useAI` flag, but the current engine still runs rules-only analysis and reports that AI was not used.

---

## Features

### 1. Request Analysis

- Accepts client request text.
- Supports a maximum input size of 3,000 characters.
- Extracts information into predefined requirement fields.
- Generates a structured project brief.
- Produces deliverables and clarification questions.

### 2. Requirement Classification

Requirements are classified into four statuses:

| Status | Meaning |
|---|---|
| `confirmed` | A verified requirement or value |
| `unclear` | Information needs clarification |
| `missing` | Information was not found |
| `conflicting` | Multiple values need resolution |

The dashboard provides status counts.

The four summary cards support navigation to their corresponding filtered requirement lists.

### 3. Evidence Highlighting

Brief Lensing tracks evidence from the original client request.

- Only verified evidence ranges are highlighted.
- Character offsets are validated against the source text.
- Invalid evidence ranges are ignored.
- Overlapping ranges are merged for display.
- Evidence navigation can jump to the corresponding original text.

### 4. Deliverables and Questions

The analysis generates:

- Deliverables.
- Items to resolve before work begins.
- Clarification questions.
- Question priority information.

### 5. Client Reply Workflow

The reply workflow supports:

- Submitting a client reply.
- Linking a reply to an existing clarification question.
- Keeping unlinked replies pending confirmation.
- Replies linked to an existing clarification question are associated with that question's field and processed as accepted. Unlinked replies require the user to select a field and explicitly accept them.
- Selecting a requirement field for a pending reply.
- Accepting or rejecting a pending reply.
- Re-running analysis after acceptance.
- Recording requirement change events.

Rejected replies do not alter accepted requirement items.

### 6. Export and Sharing

- **Copy** puts a complete Markdown brief on the clipboard.
- **Download** saves the same brief as `brief-lensing-brief-YYYY-MM-DD.md`.
- The export includes the overview, status summary, every requirement grouped by status, deliverables and pre-start items as checkboxes, and prioritized client questions.
- If clipboard access is blocked, an inline message explains what happened.

Export logic lives in `src/lib/briefExport.js` and is covered by `tests/stage1/brief-export.test.js`.

### 7. Faster Input

- Example chips appear under an empty request box and fill it in one click.
- **Ctrl + Enter** (**⌘ + Enter** on macOS) runs the analysis from the keyboard.
- A hint under the box explains why **Analyze** is disabled while it is empty.

### 8. Theme Switching

The header includes a Light/Dark theme toggle.

The selected theme is stored in browser local storage using:

`brief-lensing-theme`

The theme preference is restored when the page is reopened.

---

## Requirement Statuses

The application uses these predefined requirement field identifiers:

| Field ID | Description |
|---|---|
| `projectType` | Project type |
| `pagesAndScope` | Pages and project scope |
| `features` | Required features |
| `contentAndAssets` | Content and supplied assets |
| `designDirection` | Visual design direction |
| `deadline` | Project deadline |
| `budget` | Project budget |
| `technologyAndHosting` | Technology and hosting |
| `responsibilities` | Client and team responsibilities |
| `definitionOfDone` | Definition of completion |
| `revisionPolicy` | Revision policy |
| `targetAudience` | Intended audience |
| `supportAndMaintenance` | Post-launch support and maintenance |

These identifiers are defined in `src/shared/constants.js`.

---

## Change History Types

Brief Lensing supports six change types.

| Change type | Current classification rule |
|---|---|
| `added` | Missing becomes confirmed |
| `updated` | Confirmed value changes, or another status transition not covered by a more specific rule |
| `resolved` | Unclear becomes confirmed |
| `became_conflicting` | A non-conflicting requirement becomes conflicting |
| `conflict_resolved` | A conflicting requirement becomes non-conflicting |
| `removed` | Confirmed becomes missing |

The classification logic is implemented in:

`src/engine/changeTypes.js`

The corresponding unit tests are in:

`tests/stage1/change-types.test.js`

Note: `removed` currently describes a confirmed-to-missing status transition. It does not mean that the requirement record is physically deleted from the analysis array.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 |
| UI | React 19 |
| Language | JavaScript / JSX |
| Styling | Tailwind CSS 4 |
| Validation | Zod |
| Change classification | Custom field-level rules in `src/engine/changeTypes.js` |
| Unit and integration testing | Vitest |
| Browser E2E testing | Playwright |
| Browser automation | Chromium |
| Local saved-brief storage | Browser local storage |

Versions are maintained in `package.json` and `package-lock.json`.

---

## Project Structure

```text
brief-lensing/
├── e2e/
│   └── brief-lensing.spec.js
├── docs/
├── public/
│   ├── brief-lensing-logo.svg
│   └── brief-lensing-theme-bootstrap.js
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/
│   │   │   ├── health/
│   │   │   └── reply/
│   │   │       └── confirm/
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.js
│   │   ├── manifest.js
│   │   └── page.js
│   ├── components/
│   │   ├── AnalysisOverview.jsx
│   │   ├── Icons.jsx
│   │   ├── IntroOverlay.jsx
│   │   ├── OriginalText.jsx
│   │   ├── OutputTabs.jsx
│   │   ├── ReplyPanel.jsx
│   │   ├── RequestInput.jsx
│   │   ├── RequirementList.jsx
│   │   ├── ResultsSummary.jsx
│   │   ├── SecondaryViews.jsx
│   │   ├── Sidebar.jsx
│   │   └── TopBar.jsx
│   ├── engine/
│   │   ├── data/
│   │   ├── detectors/
│   │   ├── generate/
│   │   ├── analyze.js
│   │   ├── changeTypes.js
│   │   ├── normalise.js
│   │   ├── reply.js
│   │   └── verify.js
│   ├── hooks/
│   │   ├── useAnalysis.js
│   │   ├── useSavedBriefs.js
│   │   └── useTheme.js
│   ├── lib/
│   │   ├── api/
│   │   ├── storage/
│   │   └── briefExport.js
│   └── shared/
│       ├── constants.js
│       ├── exampleRequests.js
│       ├── schemas.js
│       └── storageKeys.js
├── tests/
│   ├── api/
│   └── stage1/
├── .env.example
├── package.json
├── playwright.config.cjs
├── vitest.config.mjs
└── README.md
```

### Main architectural responsibilities

- `src/engine/`: Analysis, detection, normalization, verification, generation, and reply processing.
- `src/engine/detectors/`: Requirement-specific detection modules.
- `src/engine/generate/`: Brief, checklist, and question generation.
- `src/shared/`: Shared constants, schemas, example requests, and the single list of browser storage keys (`storageKeys.js`).
- `src/components/`: User interface components.
- `src/hooks/`: Client-side analysis, saved-brief, and theme state.
- `src/lib/api/`: Frontend API client.
- `src/lib/briefExport.js`: Pure Markdown export helpers.
- `src/lib/storage/`: Browser storage helpers and saved-brief repository.
- `src/app/api/`: Next.js API routes.
- `tests/`: Vitest unit and integration tests.
- `e2e/`: Playwright browser tests.

---

## Getting Started

### Prerequisites

- Node.js and npm.
- Windows, macOS, or Linux.
- Chromium for browser E2E testing.

### 1. Clone the repository

```bash
git clone https://github.com/jayesh-lihekar/brief-lensing.git
cd brief-lensing
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file to a local environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS / Linux:

```bash
cp .env.example .env.local
```

Review the configuration before enabling optional providers.

### 4. Start the development server

```bash
npm run dev
```

Open:

http://localhost:3000

---

## Environment Configuration

The current `.env.example` contains:

```env
LLM_PROVIDER=none
GEMINI_API_KEY=
MAX_INPUT_CHARS=3000
```

| Variable | Example value | Purpose |
|---|---|---|
| `LLM_PROVIDER` | `none` | Provider configuration |
| `GEMINI_API_KEY` | Empty | Gemini credential placeholder |
| `MAX_INPUT_CHARS` | `3000` | Maximum request input size |

Keep API keys and other secrets in local environment files or deployment environment settings. Do not commit real credentials.

The checked-in example uses `LLM_PROVIDER=none`.

---

## Application Workflow

The current main workflow is:

1. Enter the original client request.
2. Run analysis.
3. Review the generated project brief.
4. Review requirement statuses.
5. Open Deliverables and Questions.
6. Navigate to the original source evidence.
7. Submit a client reply.
8. Review pending replies.
9. Accept or reject a reply.
10. Review the generated change history.

Accepted replies are included when the analysis is regenerated. Rejected replies do not change accepted requirements.

---

## API Reference

The application exposes the following Next.js API routes.

### `GET /api/health`

Checks whether the API route is responding.

Successful response:

```json
{
  "ok": true
}
```

### `POST /api/analyze`

Analyzes a client request.

Request shape:

```json
{
  "requestText": "We need a website for our business.",
  "useAI": false
}
```

The request is validated using `AnalyzeInputSchema`.

Possible response categories:

- `200`: Analysis result.
- `400`: Invalid JSON or invalid input.
- `500`: Internal analysis failure.

### `POST /api/reply`

Processes a client reply against a brief state.

Request structure:

```json
{
  "briefState": {
    "briefId": "existing-brief-id",
    "version": 1
  },
  "newReply": {
    "text": "The project budget is INR 50000.",
    "questionId": null
  }
}
```

The `briefState` must contain the complete state required by the reply schema. The abbreviated object above is illustrative, not a complete valid request.

Possible responses:

- `200`: Reply successfully processed.
- `400`: Invalid reply input or question linkage.
- `409`: Brief state/version conflict.
- `500`: Internal reply processing failure.

Unlinked replies remain pending confirmation.

### `POST /api/reply/confirm`

Accepts or rejects a pending reply.

Request structure:

```json
{
  "briefState": "complete-validated-brief-state",
  "briefId": "existing-brief-id",
  "replyId": "existing-reply-id",
  "matchedFieldId": "budget",
  "confirmed": true
}
```

The `briefState` placeholder must be replaced with the complete state object.

For rejection, `matchedFieldId` is `null` and `confirmed` is `false`.

Possible responses:

- `200`: Reply decision processed.
- `400`: Invalid confirmation or field mismatch.
- `404`: Reply not found.
- `409`: Reply is no longer pending or brief mismatch.
- `500`: Internal confirmation failure.

---

## Storage and Persistence

### Saved briefs

Saved briefs are currently stored in browser local storage.

Storage key:

`brief-lensing.savedBriefs.v1`

The saved-brief repository:

- Saves a brief.
- Retrieves saved briefs.
- Deletes a saved brief.
- Keeps a maximum of 30 saved briefs.

Saved briefs are browser-specific. This is not a shared server database.

### Theme preference

Theme selection uses:

`brief-lensing-theme`

### Reply history

The current `ReplyPanel` maintains reply state inside the component. Persistent reply-history restoration after a page refresh is still a planned improvement.

---

## Testing

Brief Lensing uses Vitest for unit/integration tests and Playwright for browser-level E2E tests.

### Run unit and integration tests

```bash
npm test
```

### Install the Playwright browser

```bash
npx playwright install chromium
```

### Run browser E2E tests

First create a production build:

```bash
npm run build
```

Then run:

```bash
npm run test:e2e
```

The current Playwright configuration:

- Uses Chromium.
- Runs against `http://127.0.0.1:3100`.
- Starts the production server automatically.
- Stores test output under `test-results/`.
- Captures screenshots, videos, and traces when tests fail.

Ensure port `3100` is available.

### Run lint

```bash
npm run lint
```

The current codebase passes lint with no reported problems.

### Last verified test baseline

During the current development cycle:

- Vitest: 337 tests passed across 25 test files.
- Playwright: 5 browser E2E tests passed.
- ESLint: no problems reported.
- Production build: passed.

These are development verification results and may change as the codebase evolves.

---

## Production Build

Create a production build:

```bash
npm run build
```

Run the production server locally:

```bash
npm start
```

By default, Next.js serves the application on:

http://localhost:3000

---

## Netlify Deployment

**Deployment status: Live on Netlify** — https://brief-lensing-ranq.netlify.app/

For the full Round 2 submission write-up (architecture, decisions, services, team contributions), see [`SUBMISSION.md`](SUBMISSION.md).

Every push to `main` triggers a new Netlify deploy. To set up a deployment from scratch:

1. In Netlify, choose **Add new site → Import an existing project** and select this GitHub repository.
2. Use these build settings:

   | Setting | Value |
   |---|---|
   | Branch to deploy | `main` |
   | Base directory | *(empty: the repo root)* |
   | Build command | `npm run build` |
   | Publish directory | `.next` |

3. Add environment variables under **Site configuration → Environment variables**:
   - `NODE_VERSION` = `22`
   - `LLM_PROVIDER` = `none`
   - `MAX_INPUT_CHARS` = `3000`
4. Deploy, then open `/api/health` on the site URL and confirm it returns `{"ok":true}`.
5. Check that **Visitor access** protection is off so the link opens without a sign-in.

Netlify detects Next.js and sets up its runtime automatically; no extra plugin is needed. Do not add real API credentials to source files or commit them to Git.

---

## Known Limitations and Roadmap

The following work is not represented as completed functionality.

### Planned dashboard improvements

- Four separate information cards:
  - Missing Brief.
  - Unclear.
  - Cleared.
  - Replies.
- Independent copy functionality for information items.
- Editing and updating individual requirements.
- Synchronization between edits, status counts, and analysis.

### Planned persistence improvements

- Persistent reply history after page refresh.
- Updating an existing saved brief without creating a new ID.
- Synchronizing reply decisions with saved analysis state.

### Planned quality and release work

- Further change-type integration and API scenario coverage.
- Additional browser E2E coverage.
- README and technical documentation maintenance.
- Real client testing.
- Final release validation.

---

## Project Status

Brief Lensing is an actively developed MVP.

The current verified baseline includes requirement analysis, evidence navigation, client reply confirmation, Markdown export, six change-type classification tests, theme preference persistence, 337 Vitest tests, and five Playwright E2E tests.

The app is deployed on Netlify. The remaining roadmap features are still pending.

---

## License

No license has been declared in this repository yet.