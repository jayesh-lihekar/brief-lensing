# Brief Lensing — Round 2 Submission (The Build)

**Turn vague client requests into structured, evidence-checked project briefs.**

| | |
|---|---|
| Live app | https://brief-lensing-ranq.netlify.app/ (public, no sign-in) |
| Source code | https://github.com/jayesh-lihekar/brief-lensing (public) |
| Team | Jayesh Lihekar (backend, deployment, documentation) · Miheersingh Yashpalsingh Baghele ([@MiheersinghRajput](https://github.com/MiheersinghRajput)) (frontend) |

---

## 1. What the product does

Freelancers and small agencies receive client requests that mix clear requirements with vague words ("ASAP", "affordable", "modern"), missing decisions and contradictions. Brief Lensing reads a request and, in about a second:

1. Classifies 13 standard project fields as **confirmed**, **unclear**, **missing** or **conflicting**.
2. Shows the **exact quote** from the client's text behind every finding, and jumps to it.
3. Generates an editable **project brief**, a **deliverables checklist** and **prioritised questions** to send back to the client.
4. Lets the user record the **client's reply**, accept or reject it, and re-runs the analysis with a **change history** (added, updated, resolved, conflict resolved, …).
5. Exports the whole brief as **Markdown** (copy or download) and saves briefs in the browser.

### Core workflow (end to end)

```
Paste request ─► Analyze ─► Review status cards ─► Open evidence in original text
      ▲                                                        │
      │                                                        ▼
  New brief ◄── Save / Download brief ◄── Accept or reject reply ◄── Send questions, record reply
```

Every step above works on the live link and is covered by automated browser tests.

---

## 2. Architecture

```
┌──────────────────────────── Browser (React 19) ─────────────────────────────┐
│  page.js ── TopBar · Sidebar · RequestInput · AnalysisOverview · OutputTabs │
│             ReplyPanel · SecondaryViews (Briefs, Examples, Learn)           │
│  hooks:  useAnalysis (active draft) · useSavedBriefs · useTheme            │
│  lib:    api/client.js (fetch) · briefExport.js · storage/ (localStorage)  │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                │ JSON over HTTPS
┌───────────────────────────────▼──── Next.js 16 API routes (serverless) ─────┐
│  GET  /api/health          POST /api/analyze                                │
│  POST /api/reply           POST /api/reply/confirm                          │
│  Every request and response is validated with Zod (src/shared/schemas.js)  │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                │
┌───────────────────────────────▼──────────── Analysis engine (src/engine) ───┐
│ 1 normalise   Clean text, keep exact character offsets                     │
│ 2 detect      8 rule detectors: vague language · features · dates ·        │
│               money · pages/scope · responsibilities (2) · project details │
│               (+ a pinned detector for confirmed client replies)           │
│ 3 verify      Keep only candidates whose quote exists at the stated        │
│               position in the source; reject the rest with a reason        │
│ 4 label       confirmed / unclear / missing / conflicting per field        │
│ 5 generate    project brief · checklist · prioritised questions            │
│ 6 changes     classify what changed between versions after a reply         │
│ Data:  fields.js (13 fields) · featureLexicon.js · vagueWords.js           │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Deployment:** GitHub `main` → Netlify builds with `npm run build` and serves the pages statically and the API routes as serverless functions. Each push to `main` redeploys.

---

## 3. Main technical decisions

| Decision | Why |
|---|---|
| **Rules-based engine instead of an AI model** | Results are predictable, fast (no network call), free to run, and every finding can be explained. A wrong guess in a client brief costs real money, so traceability came first. |
| **Evidence verification as a separate stage** | No finding reaches the user unless its quote exists at the exact character position in the client's text. This rule also applies to any future AI suggester, so AI can never invent requirements. |
| **One shared data contract validated with Zod** | Frontend and backend were built by different people. A single schema file (`src/shared/schemas.js`, documented in `docs/CONTRACT.md`) let both sides work in parallel, and rejects malformed data at every API boundary. |
| **Four statuses, including "conflicting"** | Two different budgets or dates in one request is common and dangerous. Treating it as its own status forces an explicit decision instead of silently picking one value. |
| **Reply confirmation with human approval** | Replies not linked to a question stay *pending* until the user picks the field and accepts. The engine never changes accepted requirements on its own. |
| **Local-first storage** | Saved briefs, the active draft and the theme live in the browser's localStorage. No accounts, no database and no client data on our servers, which keeps the app private and free to host. |
| **Next.js API routes on Netlify** | One codebase for UI and API, zero server management, free hosting tier. |
| **Accessibility and keyboard use built in** | Labelled controls, keyboard tab navigation, Ctrl/Cmd + Enter to analyse, readable contrast in both themes, layout tested at mobile width. |

---

## 4. APIs, AI models, datasets, libraries and services

### APIs
- **Own API only:** `/api/health`, `/api/analyze`, `/api/reply`, `/api/reply/confirm` (documented in `README.md`).
- **No third-party APIs are called** by the app.

### AI models
- **None in the current build.** All analysis is rule-based. The API accepts a `useAI` flag, but the engine reports "rules-only" because no model is connected.

### Datasets
All written by the team, stored in `src/engine/data/`:

| File | Contents |
|---|---|
| `fields.js` | The 13 requirement fields, labels and descriptions |
| `featureLexicon.js` | Feature vocabulary (booking, payments, search, …) and synonyms |
| `vagueWords.js` | Vague-language registry ("ASAP", "affordable", "modern", …) |

`src/shared/exampleRequests.js` holds four sample client requests used in the app's Examples view. No external or public datasets are used.

### Libraries (all free, open source)

| Library | Version | Use |
|---|---|---|
| Next.js | 16.5 | Framework, API routes, build |
| React / React DOM | 19.3 | User interface |
| Tailwind CSS | 4.3 | Styling and themes |
| Zod | 4.6 | Runtime validation and data contract |
| Vitest | 5.1 | Unit and integration tests |
| Playwright | 1.65 | Browser end-to-end tests (Chromium) |
| ESLint + eslint-config-next | 10 / 16.5 | Code quality |

### Services
| Service | Use | Cost |
|---|---|---|
| GitHub | Source code and collaboration | Free |
| Netlify | Hosting and serverless functions | Free tier |
| Google Fonts (Inter, Source Serif 4, Geist Mono) | Typography, self-hosted at build time by `next/font` — visitors' browsers never contact Google | Free |

---

## 5. Reliability and testing

| Check | Result |
|---|---|
| Unit and integration tests (Vitest) | **337 passed** across 25 files |
| Browser end-to-end tests (Playwright) | **5 passed**: full analysis + status filters + evidence jump; dark mode persistence; 3,000-character limit; reply accept/reject; example + Ctrl+Enter + Markdown download |
| Lint (ESLint) | No problems |
| Production build | Passes |
| Live deployment check | Health endpoint, analysis, invalid-input rejection (HTTP 400), saving, replies, dark mode and reload persistence verified on the live link |

---

## 6. The three improvements in this round

1. **Complete Markdown export (copy and download).** The brief, all requirements grouped by status, deliverables and pre-start items as checkboxes, and prioritised client questions export as one `.md` file. Built as a pure, unit-tested module (`src/lib/briefExport.js`). Clipboard failures now show a clear message instead of failing silently.
2. **Faster request input.** One-click example requests in the empty input, a Ctrl/Cmd + Enter shortcut to analyse, and a hint explaining why *Analyze* is disabled. Covered by a new browser test.
3. **Installable, branded web app.** Web app manifest, new app icon and logo, social-sharing metadata, and theme colours for light and dark mode.

Supporting engineering work: storage keys centralised in one module, theme logic extracted into a `useTheme` hook, unused code and an unused dependency removed, outdated browser tests repaired, consistent line endings enforced.

---

## 7. User testing and feedback

_Not yet completed._ Structured sessions with real users (target: 3–5 freelancers or students) are planned using a fixed task list and rating questions. Results will be added here once collected; no results are claimed before then.

---

## 8. Team contributions

| Member | Contribution |
|---|---|
| **Miheersingh Yashpalsingh Baghele ([@MiheersinghRajput](https://github.com/MiheersinghRajput))** | Frontend: user interface, page layout and components (request input, status cards, output tabs, requirement list, original-text evidence view, reply panel, sidebar and secondary views), theming and responsive design. |
| **Jayesh Lihekar** | Backend: analysis engine (normalisation, detectors, evidence verification, labelling, brief/checklist/question generation, change classification), API routes and validation, shared data contract, automated tests, deployment on Netlify, repository management and documentation. |

---

## 9. Known limitations and next steps

- No AI model yet; a free, optional AI assist (still passed through evidence verification, with rules as fallback) is the next planned addition.
- Saved briefs are per browser; there is no shared account or server database.
- Reply history is not yet restored after a page refresh.
- Structured user testing is still to be run.
