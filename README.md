# AppliBot AI
https://applibot-job-application.vercel.app/
**AppliBot AI** is a full-stack AI-powered job discovery, resume parsing, and automated job application tracking platform built with **React + Vite**, **FastAPI**, **Supabase**, **Google Gemini**, **Browserbase**, and **Playwright**.

It helps candidates upload a resume, automatically extract a structured profile with an ATS completeness score, discover skill-matched jobs across multiple portals, and apply either manually or via a rate-limited background browser automation queue—while tracking every application status in one dashboard.

---

## Table of Contents

- [Features Implemented](#features-implemented)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Local Setup & Running](#local-setup--running)
- [Database Setup](#database-setup)
- [Running Tests & CI](#running-tests--ci)
- [Docker Deployment](#docker-deployment)

---

## Features Implemented

### 1. Authentication & Onboarding
- **Email/Password & Google OAuth** powered by Supabase Auth (`/signin`, `/signup`, `/auth/callback`), including Google account switching in Profile Settings.
- **Auto-Provisioned Profiles & Onboarding Gate**: Automatically creates a `public.profiles` record on first login and prompts new users with `OnboardingModal` to upload a resume before entering the dashboard.

### 2. AI Resume Parsing & Profile Scoring
- **PDF & DOCX Upload** (up to 10 MB) stored in the Supabase Storage `resumes` bucket with signed preview/download URLs (`POST /api/resume/upload`).
- **Text Extraction**: Uses **PyMuPDF** (`pymupdf`) for `.pdf` and **python-docx** for `.docx`/`.doc` files.
- **Structured Extraction via Google Gemini**: Uses the `google-genai` SDK (`GEMINI_MODEL`, defaulting to `gemini-3.8-flash` with fallbacks `gemini-3.5-flash-lite` and `gemini-flash-latest`) to extract contact details, headline, summary, skills, work experience, education, projects, certifications, and up to 5 target `job_categories`. Includes a deterministic regex heuristic parser fallback (`_heuristic_resume_parser`) if LLM calls fail.
- **Multi-Resume Management**: Upload multiple resumes, switch the primary resume (`POST /api/resume/set-primary`), and delete resumes with automatic primary promotion (`DELETE /api/resume/{resume_id}`).
- **0–100 Profile Completeness Score**: Evaluates 7 weighted criteria consistently across backend and frontend:
  - Contact Information (20 pts)
  - Primary Resume (20 pts)
  - Core Technical Skills (15 pts)
  - Headline & Summary (15 pts)
  - Work Experience (15 pts)
  - Education (10 pts)
  - Projects, Certifications, or Social Links (5 pts)

### 3. Multi-Platform Job Discovery & Smart Caching
- **Job Sources**:
  - **RapidAPI (`jobs-search-api.p.rapidapi.com`)** querying **Indeed**, **Naukri**, and **Glassdoor** based on the candidate's target roles, skills, and location preferences.
  - **Greenhouse Public Boards API** (`boards-api.greenhouse.io`) querying direct tech openings (e.g., GitLab, Canonical, Elastic, Docker, Stripe).
- **Skill Match Scoring**: Computes a keyword-overlap `match_score` (60–99) comparing each job title, description, and required skills against the candidate's skills list.
- **6-Hour Cache & 24-Hour Retention**: Serves cached rows from Supabase `jobs` if fetched within 6 hours, purges records older than 24 hours, and refreshes automatically via a native FastAPI lifespan background loop (`periodic_job_fetch_loop`) running every **5.5 hours**.
- **Filtering & Organization**: Filter by search query, platform (`Greenhouse`, `Indeed`, `Naukri`, `Glassdoor`), job type, and experience level; sort by match score, salary, company, or newest; bookmark to **Saved Jobs** or view **Applied Jobs**.

### 4. Dual Apply Workflow & Browser Automation
Clicking **Apply Now** opens `DualApplyModal`, giving the candidate two paths:
- **Manual Apply**: Opens the external job URL in a new tab and tracks confirmation (`POST /api/applications/manual` or `PATCH /api/jobs/{job_id}/apply`).
- **AI Auto-Apply** (`POST /api/applications/queue`): Runs asynchronously via FastAPI `BackgroundTasks`:
  - **Rate Limiting**: Capped at **3 AI auto-applications per hour** per user (`HOURLY_AUTO_APPLY_LIMIT = 3`) in a sliding 1-hour window.
  - **Concurrency Control**: `ConcurrencyManager` enforces **1 active browser task per user** and a global server-wide semaphore (`MAX_CONCURRENT_BROWSERS`, default `3`).
  - **Pre-Apply Form Scanner & Missing Info Flow**: `form_scanner.py` identifies required fields, caches detected schemas in `platform_schemas`, and compares them against the user's profile and primary resume.
    - If required fields are missing, status becomes `missing_info` and execution pauses; the user can fill them in `MissingFieldsModal` (`POST /api/applications/{application_id}/complete-missing`), saving them to `profiles` and immediately resuming submission.
    - If a posting hits a login wall, anti-bot block, or native Naukri/Indeed portal gate, it is marked `needs_review` with a prompt to apply manually.
  - **Cloud + Local Stealth Browser Execution**: Connects to **Browserbase** over Playwright CDP (`connect_over_cdp`) when configured and within quota, or falls back to a local stealth headless **Playwright Chromium** context (`create_stealth_browser_context`).
  - **ATS Adapters**: Includes a dedicated `greenhouse_adapter.py` and a `generic_adapter.py` with external apply-button traversal (`resolve_application_page`), field filling, resume attachment, and submission verification.
- **Live Status Tracking**: `ApplicationStatusPage` polls every 10 seconds and displays lifecycle badges (`in_queue`, `scanning`, `missing_info`, `filling`, `applied`, `needs_review`, `failed`), Browserbase session links, and retry/resume actions.

### 5. Dashboard, Theme & Account Security
- **Dashboard Overview (`HomePage`)**: Welcome banner, application status distribution donut chart (`Recharts`), weekly calendar strip, platform filter selector, profile completeness card, and recent activity feed.
- **Light / Dark / System Theme**: Persisted via `ThemeContext`.
- **OTP-Verified Account Deletion**: `ProfileSettingsPage` & `DeleteAccountModal` send a 6-digit confirmation code with a 10-minute expiry (`email_service.py` via SMTP or console dev-mode fallback) before deleting the user's applications, resumes, profile, and Supabase Auth record.
- **Billing & Plan Page**: Displays the current **Free Forever Tier** (`MVP Free Access`) and the 3/hour AI auto-apply safety cap (static MVP credit display; no payment gateway is integrated).

---

## Architecture Overview

![Pipeline Architecture](docs/pipeline_architecture.png)

1. **Frontend (React + Vite)** communicates with **Supabase** (Auth + direct table reads/RLS) and the **FastAPI Backend** (AI resume parsing, job search aggregation, auto-apply queue, and account deletion).
2. **FastAPI Backend** orchestrates:
   - Resume extraction (`PyMuPDF` / `python-docx`) + **Google Gemini** structured JSON extraction.
   - Job discovery via **RapidAPI** + **Greenhouse** boards, persisted to Supabase `jobs` with a 5.5-hour background refresh loop.
   - Background application workflows via `BackgroundTasks` + `ConcurrencyManager` + **Browserbase / Playwright**.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router v7, Tailwind CSS v4, shadcn/ui, Base UI, Lucide React, Hugeicons, Recharts, Sonner, `@supabase/supabase-js` |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2, `httpx`, `python-dotenv` |
| **AI & Parsing** | Google GenAI (`google-genai`), PyMuPDF (`pymupdf`), `python-docx` |
| **Automation** | Browserbase Python SDK, Playwright (Chromium) |
| **Database, Auth & Storage** | Supabase (PostgreSQL, Supabase Auth, Supabase Storage) |
| **Testing & CI/CD** | Pytest, ESLint, GitHub Actions, Docker (Backend), Vercel (Frontend) |

---

## Project Structure

```text
AI_job_application/
├── .github/workflows/ci.yml              # CI pipeline (Frontend build/lint & Backend pytest)
├── Backend/
│   ├── app/
│   │   ├── main.py                       # FastAPI app, CORS, lifespan periodic scheduler, health routes
│   │   ├── database.py                   # Supabase service-role client
│   │   ├── routers/
│   │   │   ├── applications.py           # Auto-apply queue, rate-limit, missing-info, manual apply, status
│   │   │   ├── jobs.py                   # Job search, cached reads, save/apply toggles
│   │   │   ├── profile.py                # Profile CRUD, score recalculation, OTP account deletion
│   │   │   └── resume.py                 # Resume upload, AI parsing, list, set-primary, delete
│   │   └── services/
│   │       ├── ai_extractor.py           # Google Gemini extraction, heuristic fallback, profile score
│   │       ├── extractor.py              # PDF (PyMuPDF) & DOCX (python-docx) text extraction
│   │       ├── job_search.py             # RapidAPI + Greenhouse fetcher, normalizer, 6h/24h cache
│   │       ├── periodic_scheduler.py     # 5.5-hour background sync & stale job purge loop
│   │       ├── auto_apply_service.py     # Field detection, profile comparison, Playwright submission
│   │       ├── concurrency.py            # Per-user lock & global browser concurrency semaphore
│   │       ├── platform_detector.py      # ATS/job board URL & hint classification
│   │       ├── email_service.py          # SMTP / dev-mode OTP email delivery for account deletion
│   │       └── automation/
│   │           ├── browserbase_client.py # Browserbase cloud sessions & local stealth Chromium fallback
│   │           ├── form_scanner.py       # DOM & baseline field scanning + profile comparison
│   │           └── adapters/
│   │               ├── greenhouse_adapter.py # Greenhouse form filler & submitter
│   │               └── generic_adapter.py    # Navigation resolver, login-wall detection & generic filler
│   ├── migrations/
│   │   └── 01_add_automation_fields.sql  # SQL migration for automation columns & platform_schemas table
│   ├── tests/                            # Pytest unit tests
│   ├── Dockerfile                        # Python 3.12 + Chromium image (single Uvicorn worker)
│   └── requirements.txt
├── Frontend/
│   ├── public/                           # Platform logos & landing animation assets
│   ├── src/
│   │   ├── App.jsx                       # Router & protected/public routes
│   │   ├── supabaseClient.js             # Supabase browser client
│   │   ├── context/                      # AuthContext & ThemeContext
│   │   ├── middleware/                   # ProtectedRoute & PublicOnlyRoute
│   │   ├── services/                     # jobsService.js & accountService.js
│   │   ├── lib/                          # platforms.js, profileCompleteness.js, manualApplyTracker.js
│   │   ├── components/                   # Dashboard, jobs, layout, onboarding, and shadcn/ui components
│   │   └── pages/
│   │       ├── LandingPage.jsx
│   │       ├── SignIn.jsx / SignUp.jsx / AuthCallback.jsx
│   │       └── dashboard/                # HomePage, ProfilePage, JobsPage, ResumePage,
│   │                                     # ApplicationStatusPage, SavedJobsPage, AppliedJobsPage,
│   │                                     # BillingCreditsPage, ProfileSettingsPage
│   ├── package.json
│   └── vercel.json                       # SPA rewrite config for Vercel
└── docs/                                 # Architecture notes, design specs, and visual assets
```

---

## API Endpoints

Interactive Swagger docs are available at `/docs` and ReDoc at `/redoc` when the backend is running.

| Group | Method & Path | Description |
| :--- | :--- | :--- |
| **Health** | `GET /` | Root status check (`status`, `app`, `version`, `docs`) |
| | `GET /api/health` | Health & Supabase connectivity check |
| **Resume** | `POST /api/resume/upload` | Upload PDF/DOCX, store in Supabase, parse with Gemini AI, and upsert profile |
| | `GET /api/resume/list/{user_id}` | List user resumes with signed download URLs |
| | `POST /api/resume/set-primary` | Mark a resume as primary and update `profiles.primary_resume_id` |
| | `DELETE /api/resume/{resume_id}?user_id=...` | Delete resume from storage & DB and promote next recent resume |
| **Profile** | `GET /api/profile/{user_id}` | Fetch candidate profile |
| | `PUT /api/profile/{user_id}` | Update profile fields and recalculate `profile_score` |
| | `POST /api/profile/account/send-delete-otp` | Send 6-digit account deletion OTP to registered email |
| | `POST /api/profile/account/delete-account` | Verify OTP and permanently delete user data & Auth account |
| **Jobs** | `POST /api/jobs/search` | Fetch/refresh jobs via RapidAPI + Greenhouse (6h cache / 24h retention) |
| | `GET /api/jobs` | Return cached jobs for the authenticated user |
| | `PATCH /api/jobs/{job_id}/save` | Toggle `saved_status` on a job |
| | `PATCH /api/jobs/{job_id}/apply` | Mark job as applied and record a manual application |
| **Applications** | `GET /api/applications/rate-limit` | Check remaining hourly AI auto-apply quota (`3/hour`) |
| | `POST /api/applications/queue` | Validate profile/form and queue background AI auto-apply |
| | `POST /api/applications/manual` | Record a manual job application |
| | `GET /api/applications` | List user applications joined with job details |
| | `GET /api/applications/missing-info` | List applications paused for missing profile fields |
| | `POST /api/applications/{application_id}/resume` | Resume a paused/failed application in the background |
| | `POST /api/applications/{application_id}/complete-missing` | Save missing fields to `profiles` and resume background submission |
| | `PATCH /api/applications/{application_id}/status` | Manually update application status and notes |

---

## Environment Variables

### Backend (`Backend/.env`)

```env
# Supabase (Required)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Google Gemini AI (Required for AI resume parsing; falls back to regex heuristic parser if unavailable)
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.8-flash

# Job Search (Required for RapidAPI job discovery)
RAPIDAPI_JOB_SEARCH_KEY=your-rapidapi-key

# Browser Automation (Optional - falls back to local stealth Playwright Chromium if omitted)
BROWSERBASE_API_KEY=your-browserbase-api-key
BROWSERBASE_PROJECT_ID=your-browserbase-project-id
MAX_CONCURRENT_BROWSERS=3

# CORS (Optional - comma-separated additional allowed origins)
FRONTEND_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173

# SMTP Email for Account Deletion OTP (Optional - logs OTP in dev mode if omitted)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Frontend (`Frontend/.env`)

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_BACKEND_URL=http://localhost:8000
```

---

## Local Setup & Running

### Prerequisites
- **Python 3.12+**
- **Node.js 22+** and **npm**
- A **Supabase** project with:
  - Email/Password and (optionally) Google OAuth enabled in **Authentication → Providers**
  - A Storage bucket named `resumes`
  - Tables: `profiles`, `resumes`, `jobs`, `applications`, and `platform_schemas`

### 1. Start the Backend

```bash
cd Backend
python -m venv venv

# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
playwright install chromium

# Start FastAPI server on http://localhost:8000
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

> **Note:** Run with a single worker (`--workers 1` in production) so the lifespan `periodic_job_fetch_loop()` background task executes only once.

### 2. Start the Frontend

```bash
cd Frontend
npm install
npm run dev
```

The frontend dev server runs at `http://localhost:5173`.

---

## Database Setup

If you have an existing base schema (`profiles`, `resumes`, `jobs`, `applications`), apply the automation migration in `Backend/migrations/01_add_automation_fields.sql` via the Supabase SQL Editor. It adds:
- Automation columns on `public.applications`: `browserbase_session_id`, `platform`, `missing_fields`, `field_mapping_used`, `error_message`
- Updated `apply_method` and `status` check constraints (`in_queue`, `scanning`, `missing_info`, `filling`, `applied`, `needs_review`, `failed`, etc.)
- The `public.platform_schemas` table with Row-Level Security (RLS) policies for caching detected ATS form structures.

---

## Running Tests & CI

### Backend Unit Tests

```bash
cd Backend
pytest tests/
```

Unit tests cover:
- `tests/test_form_scanner.py` — Profile field comparison, login-wall/native portal flagging, and `calculate_profile_score`
- `tests/test_navigation_resolver.py` — Login-wall domain detection and apply button selectors
- `tests/test_rate_limiter.py` — Hourly auto-apply limit constant (`3`) and stealth context helper
- `tests/test_profile_settings.py` — Account deletion OTP endpoints (integration tests against configured Supabase Auth)

### Frontend Lint & Production Build

```bash
cd Frontend
npm run lint
npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) automatically runs the Frontend lint/build and Backend `pytest tests/` on pushes and pull requests to `main`.

---

## Docker Deployment

### Backend (`Backend/Dockerfile`)

```bash
cd Backend
docker build -t applibot-backend .
docker run -p 8000:8000 --env-file .env applibot-backend
```

The container installs `gcc`, `libxml2-dev`, `libxslt1-dev`, Python dependencies, and Playwright's Chromium binary with OS dependencies, then launches `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1`.

### Frontend (Vercel)

`Frontend/vercel.json` is preconfigured with SPA rewrites (`/(.*) -> /index.html`). Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_BACKEND_URL` in your Vercel project settings and deploy the `Frontend` directory.
