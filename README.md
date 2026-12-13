# HireLens: AI-assisted resume screening

HireLens helps HR teams compare resumes against a job's requirements. It reads each PDF resume, pulls out the candidate's details, checks every job requirement against evidence in the resume, and shows the HR user what matched, what is partial and what is missing.

**HireLens is decision support only.** It never rejects, shortlists or ranks a candidate on its own. Every stage change is made by a person, and the AI output is labelled as AI-written with the evidence it used.

- **Live app:** https://hirelens-app.pages.dev
- **Challenge:** Ergode Vibe Coder assessment, Challenge 6 (AI-Powered Resume Screening & Recruitment Platform)

> The API runs on Render's free plan. If nobody has used it for a while, the first request can take up to about 50 seconds while it starts.

---

## Contents

1. [Features against the brief](#features-against-the-brief)
2. [How the AI part works](#how-the-ai-part-works)
3. [Human oversight, privacy and security](#human-oversight-privacy-and-security)
4. [Architecture](#architecture)
5. [Data model](#data-model)
6. [Run it locally](#run-it-locally)
7. [Environment variables](#environment-variables)
8. [Deployment](#deployment)
9. [AI tools used](#ai-tools-used)
10. [Known limitations and assumptions](#known-limitations-and-assumptions)

---

## Features against the brief

| # | Requirement | Status | Where in the app |
|---|---|---|---|
| 1 | HR login and dashboard | Done | `/signin` (email and password with email OTP for new accounts, or Google), then `/dashboard` |
| 2 | Create and manage jobs with required skills and experience | Done (create, edit, close, reopen, delete) | Jobs, then Post a job: upload or paste a JD, review the extracted requirements and set each one's priority |
| 3 | PDF resume upload | Done (PDF and Word) | A job's page, then Upload resumes. Files go straight from the browser to object storage through a short-lived signed URL |
| 4 | Extract name, contact, experience, skills | Done | Candidate panel: name, email, phone, LinkedIn, years of experience, latest role, education, skills. HR can correct any of these with **Edit details** |
| 5 | Matched and missing skills | Done | Candidate panel, **Requirement match**: each requirement shows Exceeds, Meets, Partial or Missing, grouped by priority |
| 6 | Candidate profiles and status | Done | Candidate panel. HR changes the stage from the stage menu; the app never changes it automatically |
| 7 | Search and filter by job, skills and status | Done | Each job has its own candidate list, with stage filters. The search box matches name, email, employer and **skills** (skills found in the resume, or requirements the AI rated as met) |
| 8 | Evaluation summary with evidence | Done | Candidate panel: an AI-written summary (labelled as such), plus the **evidence** the AI used for every requirement and what the resume does not show |

**Bonus features**

| Bonus | Status |
|---|---|
| Duplicate resume detection | Done: same email already on the job, same person twice in one upload batch, or same file name. Backed by a unique database index on job + email |
| Transparent skills-match % | Partial: the formula is fixed and explained below; HR controls each requirement's priority, which changes its weight. There is no configurable threshold |
| Role-specific interview questions | Done: **Interview questions** in the candidate panel. Generated per candidate from the job's requirements and this resume's evidence and gaps, each with what to listen for |
| HR can correct extracted data and match results | Done: **Edit details** corrects the extracted fields; each requirement's rating can be changed from its dropdown, the score recalculates, the AI's original rating stays visible with an Undo, and the candidate is marked "Edited by HR" |

---

## How the AI part works

The server calls the OpenAI API. The model IDs live in the code and can be overridden with environment variables where noted.

```
JD text or file ──► JD analysis (gpt-4o) ──► requirements with priorities ──► HR reviews and edits
                                                                                   │
PDF resume ──► text extraction ──► resume parsing (gpt-4.1-mini) ──► candidate fields
                                                                         │
                         requirements + resume ──► grading (GRADING_MODEL) ──► per-requirement rating + evidence
                                                                         │
                                         ratings ──► summary (gpt-4o-mini) ──► neutral, evidence-based overview
                                         ratings + evidence ──► interview questions (gpt-4o-mini, on request)
```

1. **JD analysis.** The job description is turned into a list of requirements (experience, technical skills, education, soft skills), each with a priority: Very Important, Important or Good to Have. HR reviews this list and can change it before the job is saved.
2. **Resume parsing.** The resume text is extracted from the PDF (with an image fallback for scanned PDFs) and parsed into structured fields with a strict JSON schema, so the model can only return the fields we expect.
3. **Grading.** For every requirement, the model must return a rating (Exceeds, Meets, Partial, Does Not Meet), the **evidence** from the resume that supports it, and the parts of the requirement the resume does not show. These are also schema-validated.
4. **Summary.** A short summary of experience, technical skills and soft skills, plus an overall overview of the main evidence and gaps. The prompt explicitly forbids saying whether the candidate is a fit or recommending a hiring decision.
5. **Interview questions (on request).** From each requirement's rating, evidence and gaps, the model writes 5 to 8 questions: verify claimed strengths with specific examples, and give the candidate a fair chance on gaps. The prompt forbids questions about personal characteristics (age, gender, family, religion, health and so on), invented facts, and hiring recommendations.

Grading and summaries run in a background queue (BullMQ on Redis), so uploading many resumes does not block the page. The candidate list updates live over a WebSocket as results arrive.

### The resume score

The score is calculated by code, not by the model. The model only gives each requirement a rating; the points come from a fixed table:

| Priority | Exceeds | Meets | Partial | Does Not Meet |
|---|---|---|---|---|
| Very Important | 10 | 7 | 4 | 0 |
| Important | 7 | 4 | 2 | 0 |
| Good to Have | 4 | 2 | 1 | 0 |

`score = ceil(points earned ÷ maximum possible points for the job × 100)`, capped at 100. The maximum is 10, 7 or 4 points per requirement depending on its priority. The table is in `server/src/constants/grading-criteria.ts` and the formula in `server/src/services/grading/cv-grading-marks.util.ts`.

The score is a reading aid. The candidate list is sorted by application date by default, not by score; HR can choose to sort by score.

---

## Human oversight, privacy and security

- **No automatic decisions.** Code never sets a candidate's stage; only an HR action does. The list is not ranked by default. The summary prompt forbids fit or hiring recommendations.
- **Explainability.** Every requirement shows its rating, the resume evidence, and what is missing, so HR can check the AI's reasoning instead of trusting a number.
- **HR has the last word.** HR can correct extracted details and override any rating. Overrides keep the AI's original value next to it, record who changed it, and can be undone.
- **Access control.** All candidate and job routes require a signed-in user. Candidate profiles and resume files are only returned to the owner of the job (or their organisation). File links are short-lived signed URLs, issued only after an ownership check.
- **Sessions.** Short-lived JWT access tokens and refresh tokens in httpOnly cookies. Login attempts are rate-limited and repeated failures lock the account temporarily.
- **Secrets.** All API keys live on the server only. The frontend only gets public values (API base URL, Google client ID). No `.env` file is committed; see `client-hirelens/.env.example`.
- **Input validation.** Every API route validates its body, params and query with Zod schemas shared between client and server (`packages/contracts`).
- **Synthetic data only.** The demo data and the example names in prompts are made up.

---

## Architecture

```
            Browser (React SPA)
                  │  https://hirelens-app.pages.dev
                  ▼
   Cloudflare Pages ── static files
        │  Pages Function forwards /api/* (same origin, so cookies stay first-party)
        ▼
   Render web service: Node.js + Express API ── Socket.IO (live updates)
        │            │               │                 │
        ▼            ▼               ▼                 ▼
   MongoDB Atlas   Redis (Render    OpenAI API     S3-compatible storage
   (data)          Key Value):      (parsing,      (Backblaze B2): resumes,
                   BullMQ queues    grading,       uploaded directly from the
                                    summaries)     browser via signed URLs
```

**Repository layout (pnpm monorepo, Turborepo)**

| Path | What it is |
|---|---|
| `client-hirelens/` | React 19 + Vite + TypeScript frontend. Tailwind CSS 4, TanStack Query and Table, React Router |
| `client-hirelens/functions/` | Cloudflare Pages Function that forwards `/api/*` to the API |
| `server/` | Express 5 + TypeScript API. Mongoose, BullMQ, Socket.IO, OpenAI SDK, AWS S3 SDK |
| `packages/contracts/` | Zod request and response schemas shared by client and server |
| `packages/api-client/`, `packages/client-utils/` | Shared frontend helpers |
| `render.yaml` | Render Blueprint for the API and Redis |

**Why this stack**

- **TypeScript end to end** with shared Zod contracts, so the client and server can't drift apart on request shapes.
- **MongoDB** because parsed resumes and grading results are nested documents of varying shape.
- **A background queue** because grading takes several seconds per resume and HR often uploads many at once.
- **Direct-to-storage uploads** keep large files off the API server.

---

## Data model

The main MongoDB collections (Mongoose models in `server/src/model/`):

| Collection | Key fields |
|---|---|
| `users` | email, hashed password, verified flag, refresh token |
| `userhrs` | HR profile linked to a user, organisation, role |
| `organisations` | organisation name and company profiles |
| `jobdescriptions` | title, description, `jd_grading` (requirements grouped by category, each with a priority), `total_marks`, status (open or closed), `added_by` (owner) |
| `jobapplications` | one per candidate per job: `jobId`, name, email, phone, LinkedIn, `technicalSkill`, experience, `resume` (file URL), `resumeParsedData`, `cvGrading` (per-requirement rating, evidence, missing elements, summary), `screeningScore`, `stage` and `stageHistory`, comments. Unique index on `jobId + email` |
| `gradingtasks`, `resumeparsingtasks` | background job tracking |
| `flaggedcandidatelogs` | candidates flagged by HR for review, with the reason |
| `loginevents`, `userloginstats` | sign-in audit trail |

```
User 1──1 UserHR *──1 Organisation
User 1──* JobDescription 1──* JobApplication
```

---

## Run it locally

### Prerequisites

- Node.js 24 and pnpm 12 (`corepack enable` or `npm i -g pnpm@12`)
- MongoDB 6+ (local or a free Atlas cluster)
- Redis 7+ (for the background queue)
- An OpenAI API key
- An email-sending key from [Brevo](https://www.brevo.com/) for sign-up codes. Optional locally: without it, codes are logged by the server instead of sent

### Steps

```bash
pnpm install

# 1. Configure the API
cp server/.env.example server/.env      # then fill in the values below
# 2. Configure the frontend
cp client-hirelens/.env.example client-hirelens/.env

# 3. Start a local S3-compatible store for resume files (port taken from S3_ENDPOINT_URL)
pnpm --filter server s3:mock

# 4. In another terminal, start the API and the frontend
pnpm dev
```

- Frontend: http://localhost:5173 (or the port Vite prints)
- API: http://localhost:8000 (health check: `/api/v1/health`)

### Database setup

There are no migrations; Mongoose creates collections and indexes on first use. To load synthetic demo jobs and candidates into an existing account:

```bash
pnpm --filter server seed:demo you@example.com
```

---

## Environment variables

Copy the example files and fill them in. Every variable is listed there with a comment:

- **API:** [`server/.env.example`](server/.env.example) → `server/.env`
- **Frontend:** [`client-hirelens/.env.example`](client-hirelens/.env.example) → `client-hirelens/.env`

The ones you must set to run it:

- `MONGODB_URI` and `REDIS_URL`: database and queue.
- `OPENAI_API_KEY`: resume parsing, grading and summaries.
- `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `SYSTEM_ADMIN_ACCESS_TOKEN_SECRET`: any long random strings.
- `AWS_*`, `S3_BUCKET_NAME`, `S3_ENDPOINT_URL`: file storage (the defaults in the example work with the local mock).
- `VITE_API_URL` (frontend): where the API runs, e.g. `http://localhost:8000`.

Optional: `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` for Google sign-in, and `BREVO_*` to send real sign-in emails (in local mode the codes are printed in the server log instead).

---

## Deployment

| Part | Where |
|---|---|
| Frontend | Cloudflare Pages, built from `client-hirelens` with `VITE_API_URL=same-origin`. A Pages Function forwards `/api/*` to the API (`API_ORIGIN` variable) |
| API + Redis | Render, defined in `render.yaml` (Blueprint). Secrets are entered in the Render dashboard, not in the file |
| Database | MongoDB Atlas (free tier) |
| File storage | Backblaze B2 (S3-compatible), private bucket. CORS allows uploads only from the app's origins |

Pushing to `main` redeploys both the frontend and the API.

---

## AI tools used

- **Claude Code (Anthropic)**: my main coding assistant. I used it to plan the scope against the brief, write and refactor features (merged sign-in and sign-up, Google sign-in, evidence display, skill search, the access-control fixes), debug the deployment (Render build caching, the MongoDB TLS setting, Backblaze CORS), audit the app against the acceptance checklist and draft this README. I reviewed, tested and can explain every change.
- **OpenAI models inside the product**: gpt-4o (JD analysis), gpt-4.1-mini (resume parsing), the grading model set by `GRADING_MODEL`, and gpt-4o-mini (summaries and interview questions).

---

## Known limitations and assumptions

- **Corrections:** HR can fix extracted fields and override ratings, but editing work history and education entries line by line is not supported, and an edit does not re-run the AI evaluation.
- **Match percentage:** the points table is fixed; HR controls the weights only through each requirement's priority, and there is no pass threshold (on purpose, to avoid automatic cut-offs).
- **Duplicate detection** is by email, by person within one upload batch, and by file name, not by comparing resume content.
- **AI accuracy:** extraction and ratings can be wrong, especially for unusual resume layouts or scanned PDFs. That is why the evidence is shown next to every rating.
- **Free-tier hosting:** the API sleeps when idle and takes up to about 50 seconds to wake. Background grading uses the same small instance, so large batches take a while.
- **Demo data:** the resume files of the seeded demo candidates are not in the deployed storage, so their resume preview may not open; their parsed data and grading are present.
- **Features outside this brief** (for example the talent pool across jobs and team chat) still work but were not the focus of this submission.
- **Assumptions:** one HR user owns the jobs they create; English-language resumes; PDF or Word files up to the upload size limit.
