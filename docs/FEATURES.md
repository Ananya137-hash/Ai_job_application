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

## ### FEATURE 7: Auto Apply + Manual Apply
- [ ] TWO application modes — user always chooses:
  **Auto Apply (via Browserbase):**
  - [ ] LinkedIn Easy Apply: Browserbase opens job, clicks Easy Apply, submits
  - [ ] External Job URL: Browserbase opens external site, auto-fills form, submits
  - [ ] User's profile data used to fill form fields
  **Manual Apply:**
  - [ ] Opens job link in a new browser tab
  - [ ] User reviews job details
  - [ ] Applies manually at their own pace
  - [ ] Can Save or Skip
- [ ] User is ALWAYS in control — "You choose. You control. We assist."

## ### FEATURE 8: Application Status Tracking
- [ ] Every applied job gets tracked in `applications` table
- [ ] Status states: Applied, Application Sent, In Review, Under Review, Interview, Interview Scheduled, Rejected, Not Selected, Follow-up, Need Follow-up
- [ ] Status automatically updated when auto-apply completes
- [ ] Manual status updates via UI (drag-and-drop Kanban or dropdown)
- [ ] All data is secure and private (Row Level Security)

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
