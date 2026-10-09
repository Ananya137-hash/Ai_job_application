# AI Job Application Agent SaaS - Architecture

## SECTION 1: High-Level Architecture

```mermaid
flowchart TD
    subgraph Frontend [Frontend - React/Vite]
        UI[User Interface]
        Auth_Context[Auth Context]
    end

    subgraph Backend [Backend - FastAPI]
        API[REST API]
        Services[Business Logic & AI]
    end
    
    subgraph Supabase [Supabase Database & Auth]
        DB[(PostgreSQL DB)]
        Auth[Supabase Auth]
        Storage[Blob Storage]
    end

    subgraph Third_Party [Third Party APIs]
        JobSearchAPI[jobs-search-api.p.rapidapi.com]
        LLM[OpenAI / Claude/gemini]
        Browserbase[Browserbase]
    end

    UI -->|REST API Calls| API
    UI -->|Auth & Data Reads (Anon Key)| Supabase
    Auth_Context --> Auth
    
    API -->|Admin Ops (Service Role)| Supabase
    Services -->|Job Discovery| JSearch
    Services -->|Extraction & Generation| LLM
    Services -->|Auto-Apply Automation| Browserbase
```

## SECTION 2: End-to-End Workflow
1. Connect LinkedIn / Upload Resume → Supabase Auth + Supabase Storage

    AuthUI -->|OAuth Request| LinkedInAPI - or signup using google outh
    AuthUI -->|Sign In| SupabaseAuth

2. Profile Sync + Detail Extraction → Backend + LLM
3. Complete Missing Details → Frontend validation
    %% Step 2 & 3: Extraction & Completion
    API -->|Raw Text| Extractor
    Extractor -->|Parse Text| LLM
    LLM -->|Structured JSON| Extractor
    Extractor -->|Save Profile Data| Postgres
    Postgres -->|Read/Update| ProfileUI
4. AI Job Search with Browserbase/JSearch → Backend + JSearch API
5. Job List + Auto/Manual Apply → Backend + Browserbase
    Dashboard -->|Trigger Search| API
    API -->|Search Criteria| Scraper
    Scraper -->|Control Browser| Browser
    Browser -->|Scrape Jobs| Scraper
    Scraper -->|Save Jobs| Postgres

6. Status Tracking + DB Update → Supabase + Frontend Kanban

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
└── system_architecture.md             # Original architecture doc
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

### 3. Job Search & Apply Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant FastAPI
    participant JSearch
    participant DB (Supabase)
    participant Browserbase

    User->>Frontend: Trigger Job Search
    Frontend->>FastAPI: Request Job Matches
    FastAPI->>JSearch: Search Jobs by Profile criteria
    JSearch-->>FastAPI: Return Job Listings
    FastAPI->>DB (Supabase): Save Jobs
    FastAPI-->>Frontend: Return Job List
    User->>Frontend: Click "Auto-Apply"
    Frontend->>FastAPI: Trigger Auto-Apply (Job ID)
    FastAPI->>Browserbase: Execute Headless Application
    Browserbase-->>FastAPI: Application Status
    FastAPI->>DB (Supabase): Update Application Status
    FastAPI-->>Frontend: Success/Failure Response
    Frontend-->>User: Update Status Tracking UI

```

## SECTION 5: Database Schema
- **auth.users** (managed by Supabase Auth): id, username, email, password , created_at
- **user_profiles**: id (FK to auth.users), full_name, headline, email, phone, location, summary, skills (text[]), education_json (JSONB), experience_json (JSONB), projects_json (JSONB), certifications (text[]), profile_score (int0-100), resume_url (text), created_at, updated_at , years_experience (int) , preferred_roles(text[]), **preferred_location (text)**, **job_type_preference (text)**
- **jobs**: id (UUID), user_id (FK), platform, title, company, company_logo, location, salary, job_type, experience_level, description, tags (JSONB), match_score (int), job_url, source_url, applied_status (boolean), saved_status (boolean), fetched_at, created_at. Deduped per user by job_url.
- **applications**: id (UUID), user_id (FK), job_id (FK), status (enum), applied_at, apply_method (enum: manual/auto_easy_apply/auto_external), source_platform (String - e.g., 'LinkedIn', 'Indeed'),created_at, updated_at
- **resumes**: id (UUID), user_id (FK), file_name, file_url (Supabase Storage path), file_type, file_size, version, is_active, uploaded_at

## SECTION 6: API Endpoints
React frontend will call these endpoints to make the workflow happen:

- POST `/api/auth/verify` — verify JWT token from frontend
- POST `/api/profile/upload-resume` — upload & trigger extraction
- GET `/api/profile/{user_id}` — get user profile
- PUT `/api/profile/{user_id}` — update profile
- POST `/api/jobs/search` — fetch jobs via jobs-search-api.p.rapidapi.com (with 6h cache)
- GET `/api/jobs` — return cached jobs for user (Supabase read-only)
- PATCH `/api/jobs/{id}/save` — toggle saved_status for a job
- PATCH `/api/jobs/{id}/apply` — mark job applied + insert into applications table
- POST `/api/applications/auto-apply` — trigger Browserbase auto-apply
- PATCH `/api/applications/{id}/status` — update application status
- GET `/api/applications` — get all applications for user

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



 ## Component Breakdown based on Workflow

### Step 1: Connect LinkedIn / Upload Resume
*   **OAuth Authentication:** We will use Supabase Auth's built-in OAuth providers to allow users to sign in with google or  LinkedIn . This gives us basic profile info , or sign up by giving username , email and password manually . 

*   **Resume Upload:** We will use Supabase Storage to securely save the uploaded PDF/DOCX files just after login a new user and as authenticated .

### Step 2: Profile Sync + Detail Extraction
*   **Backend Parsing:** FastAPI receives the uploaded resume. We use a Python library (like `PyMuPDF` or `pdfplumber`) to extract the raw text.
*   **LLM Extraction:** The raw text is sent to an LLM (OpenAI or Claude) with a prompt instructing it to extract structured data (Name,profile summary, Education/qualifications, Experience, Skills,projects,certifications,location,) and return it in a predictable JSON format.

### Step 3: Complete Missing Details
*   **Validation Logic:** The React frontend checks the JSON profile data returned from the database. If critical fields (like Skills or Experience) are empty, it renders an alert and a form. and allow user to manually fill the missing details and also suggest some relevant skills and experience based on the profile. 
*   **Progress Bar:** A simple React state calculation (e.g., `(filled_fields / total_fields) * 100`) displays the "Profile 85% Complete" UI. and also indicate to complete full profile details to get the best results .

### Step 4: AI Job Search with Browserbase
jsearch /brave api helps to search relevant jobs using applicant profile details (skills, years_experience , preffered job roles,location(`always india origin`))
*   **Orchestration:** FastAPI triggers a Python script that commands Browserbase.
*   **Scraping:** Browserbase spins up a cloud browser, navigates to Indeed/LinkedIn -job portals/job boards , types in the user's skills/experience/preferred roles/location, and extracts the HTML of job listings.
*   **Data Cleaning:** The LLM processes the scraped HTML to extract clean job titles, URLs, descriptions, and salary info, experience need , location, postinng date , job type(full-time , part-time , remote , etc) andcompany name, saving them to the Supabase `jobs` table.

### Step 5: Job List + Auto / Manual Apply
*   **The "Auto Apply" Engine:** This is the most complex backend service. When triggered, FastAPI sends the User Profile and the Job URL to Browserbase. The script tells Browserbase to click "Easy Apply" and uses the LLM to map the user's profile data to the specific form fields on the screen.
*   **Manual Apply:** The frontend simply opens the job URL in a new tab (`target="_blank"`) and when back ask applied or not yet based on that updates the local `application `status to "applied".

### Step 6: Status Tracking + DB Update
*   **Database Updates:** Whether applied manually or via the bot, the backend updates the `status` column in the `applications` table.
*   **Real-time UI:** The React Kanban board fetches these updates and visually moves the job card to the correct column (Applied, applied , etc.).