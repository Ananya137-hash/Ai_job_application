# AI Job Application Agent SaaS - Architecture

## SECTION 1: High-Level Architecture

```mermaid
flowchart TD
    subgraph Frontend [Frontend - React/Vite]
        UI[User Interface & Dashboards]
        Auth_Context[Auth Context]
        ApplyDialog[Dual Apply Dialog & Missing Info Modal]
        StatusPage[Application Status Board]
    end

    subgraph Backend [Backend - FastAPI]
        API[REST API Gateway]
        Services[Business Logic & AI Extraction]
        BackgroundTasksRunner[FastAPI BackgroundTasks Runner]
        ConcurrencyMgr[ConcurrencyManager Locks]
    end
    
    subgraph Supabase [Supabase Database & Auth]
        DB[(PostgreSQL DB: profiles, jobs, applications, platform_schemas)]
        Auth[Supabase Auth]
        Storage[Blob Storage: Resumes]
    end

    subgraph Third_Party [Third Party Services & Automation]
        JobSearchAPI[RapidAPI Job Search on  Boards]
        LLM[OpenAI / Claude / Gemini]
        Stagehand[Stagehand AI Web Helper]
        Browserbase[Browserbase Headless Cloud Browser]
    end

    subgraph Adapters [Platform Adapters]
        GHAdapter[Greenhouse Adapter]
        IndeedAdapter[Indeed Adapter]
        NaukriAdapter[Naukri Adapter]
        GlassdoorAdapter[Glassdoor Adapter]
    end

    UI -->|REST API Calls| API
    UI -->|Auth & Data Reads (Anon Key)| Supabase
    Auth_Context --> Auth
    
    API -->|Admin Ops (Service Role)| Supabase
    Services -->|Job Discovery| JobSearchAPI
    Services -->|Resume Parsing & Field Mapping| LLM
    
    %% Application Automation Flow
    ApplyDialog -->|Queue Auto-Apply| API
    API -->|Dispatch BackgroundTask| BackgroundTasksRunner
    BackgroundTasksRunner --> ConcurrencyMgr
    ConcurrencyMgr --> Adapters
    Adapters --> Stagehand
    Stagehand --> Browserbase
    Browserbase -->|Fetch PDF Resume| Storage 
    BackgroundTasksRunner -->|Update Live Status: inQueue -> Filling -> Applied| DB
    DB -->|Realtime / Refresh| StatusPage

```

## SECTION 2: End-to-End Workflow
1. **Connect / Sign In / Upload Resume** → Supabase Auth + Supabase Storage
   - Sign up / Sign in with email, Google OAuth, or LinkedIn OAuth
   - Resume stored securely in Supabase Storage bucket (`resumes`)

2. **Profile Sync + AI Detail Extraction** → Backend (FastAPI) + LLM (Gemini/OpenAI)
   - PyMuPDF / pdfplumber extracts raw text from PDF/DOCX
   - LLM transforms text into structured JSON (skills, experience, education, projects, certifications, contact info)
   - Stored in `profiles` table

3. **Complete Missing Details & Onboarding Gate** → Frontend Validation
   - Onboarding modal gates dashboard until resume is uploaded
   - Completeness score (0-100%) calculated
   - User reviews and completes essential profile fields

4. **AI Job Discovery & Caching** → Backend + RapidAPI / Greenhouse Boards
   - Syncs jobs matching user profile preferences (location, skills, role)
   - Cached in Supabase `jobs` table with 6-hour refresh policy

5. **Dual Application & Pre-Validation Check** → Apply Dialog
   - User clicks **"Apply Now"** on any job card
   - Choice dialog presents **Apply Manually** vs **Apply Automatically using AI Agent**
   - **Pre-Apply Validation:** Checks database for required applicant fields (Full Name, Email, Phone Number, Primary Resume, Location, etc.)
   - If required fields are missing: halts auto-apply, triggers alert banner with MissingField message and option to open **"Complete Missing Information" Dialog** (scrollable dialog with specific height and text inputs), saves fields directly to `profiles` table in database ("Save once, reuse forever"), and resumes/submits application directly

6. **Asynchronous Background Execution & Platform Adapters** → FastAPI BackgroundTasks + Browserbase
   - Saves record to `applications` table with status `'in_queue'` (or `'missing_info'` if incomplete)
   - Dispatches background task to **FastAPI BackgroundTasks** with **ConcurrencyManager** strictly enforcing 1 browser task at a time per user
   - **Browserbase + Stagehand** initializes cloud session and navigates to job URL
   - **Form Scanner & Field Detection:** Detects input fields, selects, uploads, checkboxes; classifies required vs optional
   - **Schema Caching:** Saves detected form schema into `platform_schemas` to accelerate future applications
   - **Platform Adapter:** Executes targeted adapter (Greenhouse, Indeed, Naukri, Glassdoor, generic ATS) to auto-fill applicant data, attach resume from Supabase Storage, and submit.
   - Updates status board: `in_queue` → `scanning` → `filling` → `applied` (or `needs_review` / `failed`)

7. **Status Tracking & History** → Application Status Page
   - Real-time status display with status badges: `Applied`, `In Queue`, `Needs Review`, `Missing Info`, `Failed`
   - User can view history and manually override statuses as interview cycles progress

## SECTION 3: File Structure
```text
AI_job_application/
├── Backend/
│   ├── venv/                          # Python virtual environment (not committed)
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py                # Supabase client initialization
│   │   ├── routers/                   # FastAPI route modules (jobs, profile, resume)
│   │   │   ├── jobs.py
│   │   │   ├── profile.py
│   │   │   └── resume.py
│   │   └── services/                  # Business logic services
│   │       └── job_search.py          # RapidAPI + Greenhouse job discovery service
│   ├── .env                           # Backend secrets (SUPABASE_URL, SERVICE_ROLE_KEY, RAPIDAPI_JOB_SEARCH_KEY, OPENAI_API_KEY)
│   ├── main.py                        # FastAPI entry point with CORS
│   └── requirements.txt               # Python dependencies
├── Frontend/
│   ├── node_modules/                  # npm packages (not committed)
│   ├── public/                        # Static assets (favicons, platform logos)
│   │   ├── favicon.svg
│   │   ├── greenhouse.svg, indeed.png, naukri.png, glassdoor.svg
│   ├── src/
│   │   ├── assets/                    # Images, fonts, static resources
│   │   ├── components/                # Reusable React components
│   │   │   ├── dashboard/             # WelcomeBanner, HomeRightSidebar, etc.
│   │   │   ├── jobs/                  # JobCard, PlatformSelector, ApplyConfirmationModal, etc.
│   │   │   └── ui/                    # shadcn/ui components (DO NOT MODIFY)
│   │   ├── context/                   # React Context providers
│   │   │   └── AuthContext.jsx        # Authentication context
│   │   ├── hooks/                     # Custom React hooks
│   │   │   └── use-mobile.ts          # Mobile detection hook
│   │   ├── lib/                       # Utility functions
│   │   │   ├── platforms.js           # Supported platform definitions (Greenhouse, Indeed, Naukri, Glassdoor)
│   │   │   ├── utils.ts               # shadcn utility (cn function)
│   │   │   └── formatSalary.js        # Salary formatting helper
│   │   ├── middleware/                # Route protection middleware
│   │   │   └── authMiddleware.jsx     # Auth guard for protected routes
│   │   ├── pages/                     # Page-level components
│   │   │   ├── dashboard/             # Dashboard sub-pages
│   │   │   │   ├── ApplicationStatusPage.jsx
│   │   │   │   ├── AppliedJobsPage.jsx
│   │   │   │   ├── BillingCreditsPage.jsx
│   │   │   │   ├── HomePage.jsx
│   │   │   │   ├── JobsPage.jsx
│   │   │   │   ├── ProfilePage.jsx
│   │   │   │   ├── ProfileSettingsPage.jsx
│   │   │   │   ├── ResumePage.jsx
│   │   │   │   └── SavedJobsPage.jsx
│   │   │   ├── AuthCallback.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── SignIn.jsx
│   │   │   └── SignUp.jsx
│   │   ├── services/                  # Frontend services
│   │   │   └── jobsService.js         # Jobs caching, sync, save, and apply service
│   │   ├── App.jsx                    # Root component with routing
│   │   ├── App.css                    # Global styles
│   │   ├── index.css                  # Tailwind directives
│   │   ├── main.jsx                   # Vite entry point
│   │   └── supabaseClient.js          # Supabase client (THE one to use)
│   ├── .env                           # Frontend env (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
│   ├── .gitignore
│   ├── components.json                # shadcn/ui config
│   ├── eslint.config.js
│   ├── index.html                     # Vite HTML entry
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json                  # TypeScript config (for shadcn compatibility)
│   └── vite.config.js
├── docs/                              # Project documentation
│   ├── PROJECT.md
│   ├── FEATURES.md
│   ├── AI_RULES.md
│   ├── ARCHITECTURE.md
│   └── MEMORY.md
├── .gitignore
├── README.md
└── system_architecture.md             
```

## SECTION 4: Data Flow Diagrams

### 1. User Authentication Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Supabase Auth
    participant Protected Route

    User->>Frontend: Sign Up / Sign In
    Frontend->>Supabase Auth: Authenticate Credentials
    Supabase Auth-->>Frontend: Return JWT & Session
    Frontend->>Frontend: Store Session in Context
    User->>Frontend: Navigate to Protected Route
    Frontend->>Protected Route: Verify Session (AuthMiddleware)
    Protected Route-->>User: Render Dashboard
```

### 2. Resume Upload & Profile Extraction Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Supabase Storage
    participant FastAPI
    participant LLM
    participant Supabase DB

    User->>Frontend: Upload Resume
    Frontend->>Supabase Storage: Save File
    Supabase Storage-->>Frontend: Return File URL
    Frontend->>FastAPI: Trigger Profile Extraction (File URL)
    FastAPI->>LLM: Send Document Content
    LLM-->>FastAPI: Return Structured Data (JSON)
    FastAPI->>Supabase DB: Update profiles table
    Supabase DB-->>FastAPI: Confirm Update
    FastAPI-->>Frontend: Return Extracted Data
    Frontend-->>User: Display Profile for Review
```

### 3. Job Application Automation Flow (Chapter 6 & 6.1)
```mermaid
sequenceDiagram
    participant User
    participant Frontend as Frontend (Apply Dialog / Missing Info Modal)
    participant FastAPI as Backend (FastAPI)
    participant DB as Supabase DB
    participant BackgroundTasks as FastAPI BackgroundTasks
    participant Stagehand as Browserbase + Stagehand
    participant Platform as ATS Platform (Greenhouse, Indeed, Naukri, Glassdoor, etc.)

    User->>Frontend: Clicks "Apply Now"
    Frontend->>Frontend: Opens Dual Apply Dialog (Manual vs Auto-Apply)
    
    alt User selects Manual Apply
        Frontend->>User: Opens Original Job Posting in New Tab
        Frontend->>DB: Optional Activity Log / Status update
    else User selects AI Auto-Apply
        Frontend->>FastAPI: POST /api/applications/queue
        FastAPI->>DB: Inspect user profile & primary resume against required fields
        
        alt Required Information Missing
            FastAPI-->>Frontend: Return status: 'missing_info' with missing fields list
            Frontend->>User: Shows Alert banner with MissingField message & "Fill Missing Data" option
            User->>Frontend: Clicks "Fill Missing Data", inputs missing fields in dialog
            Frontend->>FastAPI: POST /api/applications/{id}/complete-missing
            FastAPI->>DB: Saves updates to profiles table ("Save once, reuse forever")
            FastAPI->>BackgroundTasks: Resume & dispatch auto-apply workflow
        else All Required Fields Present
            FastAPI->>DB: Insert application (status: 'in_queue', method: 'auto')
            FastAPI->>BackgroundTasks: Dispatch background auto-apply task
        end

        FastAPI-->>Frontend: Return confirmation (Toast)
        Frontend-->>User: No waiting required — runs asynchronously in background
        
        %% Background Execution via FastAPI BackgroundTasks
        BackgroundTasks->>FastAPI: Run Platform Adapter Job (via ConcurrencyManager)
        FastAPI->>DB: Update application status: 'scanning'
        FastAPI->>Stagehand: Initialize Browserbase session + Stagehand AI Helper
        Stagehand->>Platform: Navigate to Job URL & Inspect Form
        Stagehand-->>FastAPI: Detect form fields (labels, types, required vs optional)
        FastAPI->>DB: Cache form structure in platform_schemas table
        
        FastAPI->>DB: Update application status: 'filling'
        FastAPI->>Stagehand: Auto-fill fields from Profile JSON & attach Resume PDF
        Stagehand->>Platform: Submit Application
        
        alt Submission Success
            Stagehand-->>FastAPI: Success confirmation verified
            FastAPI->>DB: Update application status: 'applied', applied_at: NOW()
        else Encountered Complex Unhandled Questions / Failure
            Stagehand-->>FastAPI: Error or Needs Review required
            FastAPI->>DB: Update application status: 'needs_review' or 'failed'
        end
    end
```

## SECTION 5: Database Schema
- **auth.users** (managed by Supabase Auth): `id`, `username`, `email`, `password`, `created_at`
- **user_profiles**: `id` (FK to auth.users), `full_name`, `headline`, `email`, `phone`, `location`, `summary`, `skills` (text[]), `education_json` (JSONB), `experience_json` (JSONB), `projects_json` (JSONB), `certifications` (text[]), `profile_score` (int 0-100), `resume_url` (text), `primary_resume_id` (UUID), `portfolio_url` (text), `work_auth_status` (text, e.g., 'Citizen', 'Visa Sponsorship Required'), `has_completed_onboarding` (boolean), `preferred_roles` (text[]), `preferred_location` (text), `job_type_preference` (text), `created_at`, `updated_at`
- **jobs**: `id` (UUID), `user_id` (FK), `platform`, `title`, `company`, `company_logo`, `location`, `salary`, `job_type`, `experience_level`, `description`, `tags` (JSONB), `match_score` (int), `job_url`, `source_url`, `applied_status` (boolean), `saved_status` (boolean), `fetched_at`, `created_at`. Deduped per user by job_url.
- **applications**: `id` (UUID), `user_id` (FK), `job_id` (FK), `platform` (e.g., 'Greenhouse', 'Lever', 'Workable', 'Wellfound', 'Indeed'), `apply_method` (`manual` | `auto`), `status` (Enum: `in_queue`, `scanning`, `missing_info`, `filling`, `applied`, `needs_review`, `failed`), `error_message` (text), `field_mapping_used` (JSONB), `applied_at` (timestamp), `created_at`, `updated_at`
- **resumes**: `id` (UUID), `user_id` (FK), `file_name`, `file_url` (Supabase Storage path), `file_type`, `file_size`, `version`, `is_primary` (boolean), `parsed_data` (JSONB), `uploaded_at`
- **platform_schemas** (cached ATS form field maps): `id` (UUID), `platform` (text), `company` (text), `job_url_pattern` (text), `detected_fields_json` (JSONB), `required_fields` (text[]), `updated_at` (timestamp)

## SECTION 6: API Endpoints
React frontend will call these endpoints to make the workflow happen:

### Authentication & Profile
- POST `/api/auth/verify` — verify JWT token from frontend
- POST `/api/profile/upload-resume` — upload & trigger extraction
- GET `/api/profile/{user_id}` — get user profile
- PUT `/api/profile/{user_id}` — update profile

### Job Search & Discovery
- POST `/api/jobs/search` — fetch jobs via jobs-search-api.p.rapidapi.com (with 6h cache)
- GET `/api/jobs` — return cached jobs for user (Supabase read-only)
- PATCH `/api/jobs/{id}/save` — toggle saved_status for a job
- PATCH `/api/jobs/{id}/apply` — mark job applied (manual apply flow)

### Job Application Automation 
- POST `/api/applications/queue` — enqueue application for AI automation (enforces 3 jobs/hour rate limit, performs pre-apply field check, dispatches FastAPI BackgroundTasks)
- POST `/api/applications/manual` — record manual application in Supabase when user applies in an external tab
- GET `/api/applications` — return all candidate applications with joined job details, status badges, and Browserbase session IDs
- GET `/api/applications/rate-limit` — return current hourly AI auto-apply quota (3 jobs/hour max)
- GET `/api/applications/missing-info` — list applications paused with status `missing_info`
- POST `/api/applications/{id}/resume` — resume paused application after completing profile fields
- POST `/api/applications/{id}/complete-missing` — save missing candidate fields directly to database (`profiles` table) and resume application
- PATCH `/api/applications/{id}/status` — user manual status override (e.g., moved to Interview/Rejected)

## SECTION 7: Architectural Rules
1. UI components MUST NOT contain database logic — database operations belong in services/backend
2. Database operations belong in service files (Backend) — never inline SQL or Supabase calls in route handlers
3. Authentication MUST be verified server-side before any sensitive operation
4. Reusable UI elements MUST be placed in `src/components/` — page-specific UI goes in `src/pages/`
5. Business logic MUST remain separate from UI rendering — use custom hooks or context for state management
6. Frontend talks to Supabase ONLY for auth and read operations using the anon key
7. All write/admin operations MUST go through the FastAPI backend using the service_role key
8. Environment variables MUST NEVER be hardcoded — always use .env files
9. The Frontend and Backend are independent deployable units — no cross-folder imports
10. shadcn/ui components in `src/components/ui/` are auto-generated — do NOT manually edit them
11. All user-specific database tables MUST have a `user_id` column and RLS policies
12. API responses MUST follow consistent format: { status, data, error }
13. Every async operation in the UI MUST have loading and error states
14. File uploads MUST be validated for type (PDF/DOCX only) and size (max 10MB) before processing
15. Automation tasks (Browserbase / Stagehand) MUST run asynchronously in background workers (FastAPI BackgroundTasks with ConcurrencyManager) — never block HTTP request threads

---

## Component Breakdown based on Workflow

### Step 1: Connect LinkedIn / Upload Resume
* **OAuth Authentication:** Supabase Auth built-in OAuth providers (Google / LinkedIn) or email/password signup.
* **Resume Upload:** Supabase Storage bucket (`resumes`) saves uploaded PDF/DOCX files immediately upon authenticated onboarding.

### Step 2: Profile Sync + Detail Extraction
* **Backend Parsing:** FastAPI receives resume file, extracts text via PyMuPDF / pdfplumber.
* **LLM Extraction:** LLM (OpenAI, Claude, Gemini) converts text to standardized JSON schema and saves to `profiles` table.

### Step 3: Complete Missing Details & Onboarding Gate
* **Validation Logic:** Frontend checks extracted JSON profile. Gating modal prevents entering dashboard until resume upload and basic details exist.
* **Progress Bar:** Profile completeness percentage (0-100%) highlights missing fields and prompts completion.

### Step 4: AI Job Search & Discovery
* Searches relevant jobs based on profile (skills, experience, preferred roles, Indian job market focus).
* Caches results into Supabase `jobs` table with 6-hour refresh policy and 24-hour cleanup.

### Step 5: Job Application Automation
* **Dual Apply Dialog:** User clicks Apply Now and selects between Manual Apply (opens tab) or Auto-Apply via AI.
* **Pre-Validation Gate & Missing Fields Dialog:** Verifies required fields in DB. If missing, displays alert banner with "Fill Missing Data" option, opens scrollable "Complete Missing Information" Dialog with specific height, saves updates directly to `profiles`, and resumes/submits application directly.
* **FastAPI BackgroundTasks:** Queues application with status `in_queue`. Runs asynchronously outside user browser session with ConcurrencyManager enforcing 1 task per candidate.
* **Browserbase + Stagehand:** Spawns cloud headless session, inspects form elements, detects field types and required flags.
* **Platform Schemas Caching:** Stores detected ATS field schemas in `platform_schemas` for rapid reuse on identical ATS platforms (Greenhouse, naukri, indeed, glassdoor ).
* **Platform Adapters:** Auto-fills applicant fields, attaches primary PDF resume from Supabase Storage, handles multi-step questions, and submits.

### Step 6: Status Tracking & DB Update
* **Status Board:** Updates Supabase `applications` table through full status lifecycle (`in_queue` → `scanning` → `filling` → `applied`, `needs_review`, `failed`) .
* **Application Status Page:** Real-time table displaying applied jobs with color-coded badges, timestamps, and manual status override controls.
