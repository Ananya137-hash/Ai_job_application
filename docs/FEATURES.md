# AI Job Application SaaS - Features Document

This document strictly defines the definitive feature list for the AI Job Application SaaS project. Do **NOT** add, assume, or hallucinate any features outside of this list. 

## ### FEATURE 1: User Authentication (Supabase Auth)
- [ ] Sign Up with email + password
- [ ] Sign In with email + password
- [ ] Sign In with Google OAuth
- [ ] Sign In with LinkedIn OAuth (stretch goal)
- [ ] Password reset via email
- [ ] Session management (auto-login on refresh)
- [ ] Protected routes — unauthenticated users cannot access dashboard
- [ ] Sign out functionality

## ### FEATURE 2: Resume Upload & Gating
- [ ] Users MUST upload a resume (PDF or DOCX) before accessing the dashboard
- [ ] Resume upload gate — a modal/page that blocks access until resume is uploaded
- [ ] No close button on the gate — user must complete the action
- [ ] Resume file stored in Supabase Storage (private, per-user bucket)
- [ ] File metadata saved to database: `file_name`, `upload_date`, `file_type`, `size`, `version/status`
- [ ] Resume page shows: file name, date, type, storage status, size, preview button
- [ ] User can re-upload/update their resume later or upload  multiple resumes  between them user can select anyone as primary  to use for auto-apply and fetch details on profile page.

## ### FEATURE 3: AI Profile Extraction
- [ ] After resume upload, AI (OpenAI/Claude) extracts structured data:
  - [ ] Profile Info: name, headline, email, phone, location, profile summary
  - [ ] Skills: all skills 
  - [ ] Work Experience: companies, roles, dates, achivements or description (keep 100 words to 500 words each)
  -[ ] experience year: years (integer feild).
  - [ ] Education: degrees, schools, dates, cgpa/percentage or GPA
  - [ ] Projects: project names, descriptions, tech used , and project Link (if has)
  - [ ] Contact Details: email, phone, LinkedIn URL
  - [ ] Certifications: name , links, date.
- [ ] Extracted data saved as structured JSON in Supabase (`profiles` table)
    
- [ ] Uses Python backend (FastAPI) with pdfplumber/PyMuPDF for text extraction + LLM for structuring

## ### FEATURE 4: Profile Completion Validation
- [ ] Frontend checks extracted profile for missing/incomplete fields
- [ ] Shows warnings: Missing Skills, Missing Education, Incomplete Experience, Missing Summary/Headline
- [ ] Profile completeness percentage shown (e.g., "Profile 85% Complete")
- [ ] User must complete critical fields (basic profile detail, education , skill , experience(in years) ,projects) before auto-apply is available
- [ ] Profile page is auto-populated from extracted data with tab-based UI (Profile, Skills, Work Exp, Education, Other)
- [ ] All fields are editable — user can update any data
- [ ] Save button persists changes back to Supabase (job sync is triggered via the Sync Jobs button on Home/Jobs or when job preferences change in the sidebar)

## ### FEATURE 5: Dashboard Layout
- [x] Fixed left sidebar navigation with:
  - [x] Logo at top (AppliBot)
  - [x] Side Navigation: Home, Profile, Resume, Jobs, Application Status.
  ** the home page and jobs show synced jobs in complementary ways:
     - Home: Synced top matching jobs in list view with multi-select platform cards (Greenhouse, Indeed, Naukri, Glassdoor; LinkedIn excluded; Lever, Workable, Wellfound removed from UI), profile completeness tracking, and recent activity timeline (no stats cards).
     - Jobs: Full jobs directory in list view with keyword search, platform filter, job type & experience filters, and sorting.
  **Application Status** has two sub-pages: saved jobs and applied jobs
  - [x] Bottom section: Billing/Credits (120/300 credits remaining), Profile Settings
  - [x] User avatar/card at bottom (name + plan badge)
- [x] Main content area on the right — renders pages based on navigation
- [x] Clean, modern, responsive design

## ### FEATURE 6: AI Job Search & Discovery
- [x] Backend external job search API integration via **jobs-search-api.p.rapidapi.com** (RapidAPI)
  - [x] Backend reads user profile (skills, experience_years, job_categories, preferred_location, job_type_preference) and builds dynamic search query
  - [x] Calls POST /getjobs with India-specific fields (country_indeed, location, site_name)
  - [x] Queries reliable RapidAPI job aggregators (indeed, naukri, glassdoor) and integrates Greenhouse public board discovery (listing platforms: greenhouse, indeed, naukri, glassdoor)
  - [x] FastAPI router: POST /api/jobs/search, GET /api/jobs, PATCH /api/jobs/{id}/save, PATCH /api/jobs/{id}/apply
- [x] Caching logic: Frontend checks Supabase jobs table; uses cache if fetched within 6 hours; backend re-syncs if older; 24-hour retention (stale rows purged by backend). Graceful fallback with visible alert banner if live API sync cannot complete.
- [x] Scraped/synced jobs saved to Supabase `jobs` table with application-level URL deduplication per user and timestamp refresh on repeat matches
- [x] Each job record: `id`, `user_id`, `platform`, `title`, `company`, `company_logo`, `location`, `salary`, `job_type`, `experience_level`, `description`, `tags` (JSONB), `match_score`, `job_url`, `source_url`, `applied_status` (boolean), `saved_status` (boolean), `fetched_at`, `created_at`
- [x] Match score computed from skill keyword overlap (0-100, scaled 60-99)
- [x] Frontend Job List / Browse Jobs page shows all matched jobs with search, sort by, and filters
- [x] Jobs filtered by selectable platform cards & badges (Greenhouse, Indeed, Naukri, Glassdoor; LinkedIn is excluded per specification)
- [x] **Job Preferences Card** in Home page right sidebar: users can set preferred_location and job_type_preference, auto-saved to profiles table
- [x] Sync Jobs button shows last-synced timestamp; triggers force-refresh which calls backend → API

## ### FEATURE 7: Job Application Automation (Manual & AI Auto-Apply)
- [x] **Dual Application Modal:**
  - [x] Triggered by clicking "Open Job URL to Apply" (or "Apply Now") on any job card
  - [x] Choice dialog presents two distinct paths:
    - [x] **Apply Manually:** Opens original job posting URL in a new tab; records manual application in Supabase
    - [x] **Apply Automatically using AI Agent:** Initiates automated validation and background processing queue
  - [x] **Hourly Rate Limiting:** Enforces maximum of 3 AI auto-apply jobs per hour per user with live quota tracking in UI and backend 429 enforcement to prevent platform flagging

- [x] **Pre-Apply Profile Validation & Missing Info Gate:**
  - [x] Form scanner inspects required applicant fields (Full Name, Email, Phone Number, Primary Resume, etc.)
  - [x] Compares required fields with user's saved profile and primary resume
  - [x] If required fields are missing: halts automation, updates status to `Missing Profile Info` (`missing_info`), displays missing fields alert banner in Dual Apply modal, Profile section, and Application Status board
  - [x] **Missing Fields Dialog Modal:** User clicks "Fill Missing Data" to open a scrollable dialog with specific height containing text inputs for all missing fields
  - [x] Saves entered information directly to database (`profiles` table) so submission can use it directly
  - [x] Once all required fields are available, automatically proceeds to submission

- [x] **Asynchronous Task Queue (FastAPI BackgroundTasks):**
  - [x] Creates entry in `applications` table with status `in_queue`
  - [x] Immediate UI feedback: toast confirms *"Added to Queue! Browserbase is scanning the form in the background."*
  - [x] Dispatches background execution to native **FastAPI BackgroundTasks** runner
  - [x] Strictly serial execution (`ConcurrencyManager` with per-user lock) to avoid race conditions, conflicts, and rate-limit issues
  - [x] Decoupled from user session: user does not need to stay on the page while the automation runs

- [x] **Platform Adapters & Browser Automation (Browserbase + Stagehand):**
  - [x] Headless cloud browser execution via **Browserbase**
  - [x] Saves Browserbase Session ID in database for viewing and debugging sessions (`https://browserbase.com/sessions/{id}`)
  - [x] Platform detector supports Greenhouse, Indeed, Naukri, Glassdoor, and generic ATS portals
  - [x] **Form Scanner & Field Detection:** Scans form inputs, selects, file uploads, and classifies required vs optional fields
  - [x] Schema caching in `platform_schemas` and application metadata
  - [x] **Form Filling & Submission:** Auto-fills candidate profile, downloads primary resume PDF from Supabase Storage and attaches it, submits form, and verifies confirmation

## ### FEATURE 8: Application Status Tracking & History
- [x] **Full Application Lifecycle Status Board (`ApplicationStatusPage.jsx`):**
  - [x] `In Queue` — Application queued and waiting for FastAPI background runner
  - [x] `Scanning` — Browserbase inspecting application page and required form fields
  - [x] `Missing Profile Info` — Automation halted; waiting for user to complete missing fields via "Fill Missing Data" dialog or Profile
  - [x] `Filling` — Actively filling form and attaching primary resume PDF
  - [x] `Applied` — Application successfully submitted and confirmed
  - [x] `Needs Review` / `Failed` — Encountered errors or unhandled CAPTCHA/custom questions
- [x] **Application Status Dashboard UI:**
  - [x] Status cards and filter tabs: All, Active / Queue, Missing Profile Info, Applied, Failed
  - [x] Displays company, role, platform badge, status badge, queued/applied date
  - [x] Direct link to Browserbase session recording for inspection and debugging
  - [x] Action button: "Complete Profile Info" links to Profile page for missing fields
  - [x] Action button: "Retry" to resume failed or reviewed applications

## ### FEATURE 9: Billing/Credits System (UI Only for MVP)
- [ ] Credits display in sidebar (e.g., 120/300)
- [ ] Credits consumed per auto-apply action
- [ ] UI shows remaining credits
- [ ] No actual payment integration in MVP — just the UI representation

## NOT FEATURES (Do NOT build these):
- [x] Cover letter generator (future scope)
- [x] Cold email generator
- [x] Interview preparation/mock interviews
- [x] Resume builder/editor (we only upload and parse)
- [x] Social media integration beyond auth
- [x] Analytics dashboard with charts (future scope, though Recharts is installed)
- [x] Notifications/push alerts
- [x] Multi-language support
