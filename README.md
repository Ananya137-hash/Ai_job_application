<div align="center">

# AppliBot AI

### Discover jobs. Understand your profile. Track every application.

An AI-powered job discovery and application tracking platform that turns a resume into a structured candidate profile, finds relevant opportunities, and helps manage manual or automated applications from one dashboard.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20AppliBot-rose?style=for-the-badge)](https://applibot-job-application.vercel.app/)
![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=flat&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Database-Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=flat&logo=python&logoColor=white)

</div>

---

## Overview

**AppliBot AI** is a full-stack application built with **React + Vite**, **FastAPI**, and **Supabase**. It uses **Google Gemini** to extract structured information from uploaded resumes and **Playwright** (with optional **Browserbase** cloud sessions) to support browser-based job applications.

Candidates can:

- Upload one or more resumes and generate a structured profile.
- Review a profile completeness score and manage their candidate information.
- Discover jobs from Indeed, Naukri, Glassdoor, and selected Greenhouse boards.
- Compare opportunities using a skill-based match score.
- Save jobs and track manual or AI-assisted applications.
- Monitor application progress and resolve missing information when required.

> **Automation note:** Job portals may require sign-in, additional verification, or manual steps. AppliBot detects supported blockers and can mark an application for review rather than treating every attempt as a successful submission.

## Key Features

<details open>
<summary><strong>Resume parsing and profile scoring</strong></summary>

- PDF and DOCX resume upload to Supabase Storage.
- Text extraction with PyMuPDF and `python-docx`.
- Structured resume information extracted with Google Gemini.
- Regex-based fallback parser when AI extraction is unavailable.
- Multiple-resume management, including primary resume selection.
- A 0–100 profile completeness score based on contact details, resume, skills, summary, experience, education, and projects/certifications/social links.

</details>

<details open>
<summary><strong>Job discovery and matching</strong></summary>

- Job search through RapidAPI sources for Indeed, Naukri, and Glassdoor.
- Direct job discovery from selected public Greenhouse boards.
- Skill-based keyword match scoring.
- Filters for platform, job type, experience level, and search terms.
- Sorting by match score, salary, company, or recency.
- Saved Jobs and Applied Jobs views.
- Supabase-backed job caching: 6-hour freshness window and 24-hour retention, with a periodic refresh loop.

</details>

<details open>
<summary><strong>Manual and AI-assisted applications</strong></summary>

- **Manual Apply:** open the original job listing and record the application.
- **AI Auto-Apply:** queue a background browser workflow.
- Pre-application form scanning to identify required fields.
- Missing profile information pauses the workflow until the candidate completes it.
- Greenhouse-specific and generic ATS adapters.
- Browser execution through Browserbase when configured, with a local Playwright Chromium fallback.
- Login walls, anti-bot restrictions, and unsupported portal flows can be flagged for manual review.
- Application status tracking, retry/resume actions, and Browserbase session links.

**Safety limits:** up to 3 AI auto-applications per user per hour, one active browser task per user, and a configurable global browser concurrency limit (default: 3).

</details>

<details>
<summary><strong>Dashboard, authentication, and account settings</strong></summary>

- Supabase email/password authentication and optional Google OAuth.
- Guided onboarding for new users.
- Dashboard with application status overview, recent activity, and profile completeness.
- Light, dark, and system theme options.
- OTP-verified account deletion.
- Free MVP plan display. No payment gateway is currently integrated.

</details>

## How It Works

```mermaid
flowchart TD
    A[Candidate signs in] --> B[Uploads resume]
    B --> C[Text extraction]
    C --> D[Gemini profile parsing]
    D --> E[Profile and completeness score]
    E --> F[Search matched jobs]
    F --> G{Choose application method}
    G -->|Manual| H[Open job portal]
    G -->|AI-assisted| I[Queue background task]
    I --> J[Scan application form]
    J --> K{Required information available?}
    K -->|No| L[Request missing information]
    L --> J
    K -->|Yes| M[Fill supported form]
    M --> N{Submission verified?}
    N -->|Yes| O[Update application status]
    N -->|Needs user action| P[Mark for manual review]
    H --> O
    P --> O
```

## Architecture

```mermaid
flowchart LR
    U[React + Vite Frontend]
    API[FastAPI Backend]
    DB[(Supabase PostgreSQL)]
    AUTH[Supabase Auth & Storage]
    AI[Google Gemini]
    JOBS[RapidAPI + Greenhouse]
    BROWSER[Playwright]
    CLOUD[Browserbase]

    U <--> API
    U <--> DB
    U <--> AUTH
    API <--> DB
    API <--> AUTH
    API --> AI
    API --> JOBS
    API --> BROWSER
    BROWSER -. optional cloud session .-> CLOUD
```

### Main responsibilities

| Component | Responsibility |
|---|---|
| React + Vite | User interface, dashboard, job browsing, profile and application views |
| FastAPI | Resume processing, job aggregation, application workflows, and account operations |
| Supabase | PostgreSQL database, authentication, and resume storage |
| Google Gemini | Structured information extraction from resumes |
| RapidAPI + Greenhouse | Job listing sources |
| Playwright + Browserbase | Browser automation using local Chromium or an optional cloud browser |

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router v7, Tailwind CSS v4, shadcn/ui, Base UI |
| UI and charts | Lucide React, Hugeicons, Recharts, Sonner |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic v2, HTTPX |
| AI and document parsing | Google GenAI, PyMuPDF, `python-docx` |
| Browser automation | Playwright, Browserbase |
| Database and authentication | Supabase, PostgreSQL, Supabase Auth, Supabase Storage |
| Testing and deployment | Pytest, ESLint, GitHub Actions, Docker, Vercel |

## Project Structure

```text
AI_job_application/
├── .github/workflows/       # GitHub Actions CI
├── Backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application and lifespan scheduler
│   │   ├── routers/         # Resume, profile, jobs, applications APIs
│   │   └── services/
│   │       ├── automation/  # Form scanner, browser client, ATS adapters
│   │       ├── ai_extractor.py
│   │       ├── extractor.py
│   │       ├── job_search.py
│   │       ├── auto_apply_service.py
│   │       └── concurrency.py
│   ├── migrations/          # Database migrations
│   ├── tests/               # Backend unit and integration tests
│   ├── Dockerfile
│   └── requirements.txt
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── middleware/
│   │   ├── pages/
│   │   ├── services/
│   │   └── lib/
│   ├── package.json
│   └── vercel.json
└── docs/                    # Architecture notes and project assets
```

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 22+ and npm
- A Supabase project
- API key for Google Gemini
- RapidAPI key for job discovery
- Browserbase credentials (optional; local Playwright Chromium is used as a fallback)

### 1. Configure the backend

Create `Backend/.env`:

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Google Gemini
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.8-flash

# Job discovery
RAPIDAPI_JOB_SEARCH_KEY=your-rapidapi-key

# Optional browser automation
BROWSERBASE_API_KEY=your-browserbase-api-key
BROWSERBASE_PROJECT_ID=your-browserbase-project-id
MAX_CONCURRENT_BROWSERS=3

# Frontend origin / CORS
FRONTEND_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173

# Optional email delivery for account-deletion OTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### 2. Configure the frontend

Create `Frontend/.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_BACKEND_URL=http://localhost:8000
```

### 3. Set up Supabase

In your Supabase project:

1. Enable Email/Password authentication and optionally Google OAuth.
2. Create a Storage bucket named `resumes`.
3. Create the required tables: `profiles`, `resumes`, `jobs`, and `applications`.
4. Apply `Backend/migrations/01_add_automation_fields.sql` to an existing base schema to add automation-related application fields and the `platform_schemas` table.

Keep service-role credentials on the backend only. Do not commit `.env` files or secret keys.

### 4. Run the backend

```bash
cd Backend

python -m venv venv

# Windows PowerShell
.\venv\Scripts\Activate.ps1

# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
playwright install chromium

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend API documentation is available at:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 5. Run the frontend

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

> **Deployment note:** Run the backend with a single Uvicorn worker when using the in-process periodic job refresh loop, so the scheduler is not started independently by multiple workers.

## Testing

### Backend

```bash
cd Backend
pytest tests/
```

The test suite includes coverage for form scanning, application-page navigation, rate limiting, and profile/account settings.

### Frontend

```bash
cd Frontend
npm run lint
npm run build
```

GitHub Actions runs frontend lint/build checks and backend tests on pushes and pull requests to `main`.

## Deployment

<details>
<summary><strong>Backend — Docker</strong></summary>

```bash
cd Backend
docker build -t applibot-backend .
docker run -p 8000:8000 --env-file .env applibot-backend
```

The Docker image includes the Python application and Playwright Chromium dependencies. The container starts Uvicorn with one worker.

</details>

<details>
<summary><strong>Frontend — Vercel</strong></summary>

Deploy the `Frontend` directory to Vercel. Configure these environment variables in the Vercel project settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_BACKEND_URL`

The included `Frontend/vercel.json` provides SPA route rewrites.

</details>

## API Reference

The backend exposes REST endpoints for:

- Health checks
- Resume upload and management
- Candidate profile management
- Job search, saving, and manual application tracking
- Application queueing, status tracking, missing-information completion, and retries
- OTP-based account deletion

For the complete interactive endpoint schema, run the backend and open **`/docs`** (Swagger UI).

---

<div align="center">

**AppliBot AI** · Built to make the job search workflow more organized and less repetitive.

[Live Demo](https://applibot-job-application.vercel.app/)

</div>
