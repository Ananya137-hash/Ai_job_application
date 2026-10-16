# 🧠 Project Memory

> This file tracks the current state of the AI Job Application Agent project. Update this file after completing each major milestone.

**Last Updated:** 2026-10-02

---

## Current Status

🟡 **Phase: Project Setup & Database Connection**

Base project structure is set up. Frontend (React/Vite) and Backend (FastAPI) scaffolded. Supabase connected and verified on both sides. JSearch API key obtained. Documentation files created.

---

## Completed ✅

### Phase 1: Planning & Architecture
- [x] Project idea defined (AI Job Application SaaS)
- [x] Tech stack decided: React/Vite (Frontend) + FastAPI (Backend) + Supabase (DB/Auth)
- [x] System architecture designed (data flow, component breakdown)
- [x] End-to-end workflow mapped (6-step flow from resume upload to application tracking)
- [x] Database schema designed (profiles, jobs, applications, resumes tables)
- [x] API endpoints planned

### Phase 2: Project Setup
- [x] Frontend initialized with Vite + React (JavaScript)
- [x] Tailwind CSS v4 installed and configured
- [x] shadcn/ui initialized and components added
- [x] Lucide React icons installed
- [x] Axios, Recharts, React Router installed
- [x] Backend initialized with FastAPI + Python
- [x] Python virtual environment created (Backend/venv)
- [x] FastAPI main.py with CORS configured
- [x] Requirements.txt generated

### Phase 3: Database & Auth Connection
- [x] Supabase project created
- [x] Frontend .env configured (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
- [x] Backend .env configured (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
- [x] Frontend supabaseClient.js created and working
- [x] Backend database.py created and working
- [x] Backend Supabase connection verified (service_role key tested successfully)
- [x] Unnecessary files identified: lib/client.ts and lib/server.ts are NOT needed (Next.js remnants)

### Phase 4: External APIs
- [x] JSearch API selected over Brave API, DuckDuckGo, and Scrapy
- [x] RapidAPI account created
- [x] JSearch API key obtained and saved to Backend/.env
- [x] API tested on RapidAPI platform

### Phase 5: UI Scaffolding
- [x] Dashboard layout created with fixed left sidebar
- [x] Navigation options added: Jobs, Resume, Profile, Application Status
- [x] Billing/Credits section added to sidebar
- [x] User avatar/profile card added to sidebar
- [x] Page files created: Dashboard, Jobs, Resume, Profile, ApplicationStatus, Settings, etc.
- [x] Auth pages created: SignIn, SignUp, AuthCallback, LandingPage
- [x] AuthContext.jsx created for authentication state management
- [x] Auth middleware created for protected routes

### Phase 6: Documentation
- [x] PROJECT.md — About the project
- [x] FEATURES.md — Feature specifications
- [x] AI_RULES.md — Rules for AI assistants
- [x] ARCHITECTURE.md — System architecture, file structure, DB schema
- [x] MEMORY.md — Project state tracker (this file)

---

## Completed ✅ (Recent Milestones)

### Phase 7: Home & Jobs Dashboard UI
- [x] Modern Home Page dashboard (`HomePage.jsx`) with Welcome Banner and real-time Supabase sync
- [x] Multi-select Platform Cards component (`PlatformSelector.jsx`) updated to Greenhouse, Indeed, Naukri, and Glassdoor (Lever, Workable, and Wellfound removed from UI; LinkedIn excluded)
- [x] Top Job Matches list with match score ordering and empty/skeleton states
- [x] Right Sidebar (`HomeRightSidebar.jsx`) with dynamic Profile Completeness checklist and Recent Activity timeline (no stats cards)
- [x] Full Jobs / Browse page (`JobsPage.jsx`) with keyword search, platform multi-filtering, type/experience filters, and sort options
- [x] Unified Job Card (`JobCard.jsx`) with company logo, title, company, location, salary in LPA in Rs (₹), job type, experience level, tags, platform badge, match percentage, progress bar, Apply Now button, and Save bookmark button
- [x] "Did you apply?" Application Confirmation Modal (`ApplyConfirmationModal.jsx`) prompting candidate after external portal opens
- [x] Saved Jobs page (`SavedJobsPage.jsx`) and Applied Jobs page (`AppliedJobsPage.jsx`) wired to Supabase
- [x] 6-hour caching logic with Supabase database (`jobsService.js`), 24-hour retention window, fallback alerting banner for live sync failures, and manual sync capability
- [x] Backend job search service (`job_search.py` + `jobs.py`) connected to RapidAPI `jobs-search-api.p.rapidapi.com` (Indeed, Naukri, Glassdoor) + Greenhouse public board discovery, persisting real listings into Supabase with automatic timestamp refresh on repeat matches

---

---

### Phase 8: Job Application Automation (Chapter 6 & 6.1)
- [x] **Dual Apply Modal (`DualApplyModal.jsx`):** Allows candidates to choose between "Apply Manually" (external portal) and "Apply Automatically using AI Agent" (FastAPI BackgroundTasks execution)
- [x] **Hourly Rate Limiting:** Enforces 3 AI applications per hour per user across backend API (`/api/applications/queue`), sliding window quota check, and frontend status indicator
- [x] **Platform Detection (`platform_detector.py`):** Identifies target platform (Greenhouse, Indeed, Naukri, Glassdoor, Generic) from posting URL
- [x] **Browserbase + Stagehand Integration:** Cloud session creation, session ID persistence in Supabase, and live replay URL generation (`https://browserbase.com/sessions/{id}`)
- [x] **Form Scanner & Field Comparator (`form_scanner.py`):** Detects required form fields, compares against candidate profile, halts on missing required info with status `missing_info`
- [x] **Missing Fields Dialog Modal (`MissingFieldsModal.jsx`):** Scrollable dialog with specific height and text inputs rendered when missing fields are detected in submit flow or on alert banners; saves data directly to `profiles` database table ("Save once, reuse forever") so submission uses it directly
- [x] **Background Execution (`auto_apply_service.py`):** Native FastAPI BackgroundTasks with `ConcurrencyManager` strictly enforcing serial browser tasks (`concurrency=1` per user)
- [x] **Platform Adapters (`greenhouse_adapter.py`, `generic_adapter.py`):** Auto-fills form inputs, attaches primary resume PDF from Supabase Storage, submits application, and updates status to `applied`
- [x] **Application Status Dashboard (`ApplicationStatusPage.jsx`):** Real-time board with lifecycle status badges, polling updates, direct Browserbase session links, and missing info "Fill Missing Data" dialog trigger
- [x] **Database Automation Migration (Supabase):** Executed SQL migration adding `browserbase_session_id`, `platform`, `missing_fields`, `field_mapping_used`, and `error_message` columns to `applications` table, updated `applications_apply_method_check` to permit `'auto'`, updated `applications_status_check` to permit the full automation lifecycle (`in_queue`, `scanning`, `missing_info`, `filling`, `applied`, `needs_review`, `failed`), and created `platform_schemas` table with RLS.
- [x] **Browserbase Live CDP Automation:** Form scanning and form filling connect over Browserbase WebSocket CDP (`connect_over_cdp`) to run headless sessions in the cloud and save verifiable replay URLs (`https://browserbase.com/sessions/{id}`).
- [x] **FastAPI Global Exception & CORS Hardening:** Added global exception handler in `Backend/app/main.py` and hardened fallback insertion in `applications.py` to prevent any unhandled 500 error from triggering browser `Failed to fetch` CORS rejections.

---

## Known Issues & Decisions

| Decision | Choice | Reason |
|:---|:---|:---|
| Frontend framework | React + Vite (SPA) | User doesn't know Next.js; Vite is simpler and faster |
| Backend framework | FastAPI (Python) | Lightweight, async, best AI ecosystem |
| Job search API | JSearch (RapidAPI) | Purpose-built for jobs, aggregates multiple platforms, 500 free/month |
| Browser automation | Browserbase | Cloud headless browser, handles anti-bot, no local setup |
| Supabase client approach | supabaseClient.js only | NOT using @supabase/ssr — this is an SPA, not Next.js |
| lib/client.ts & server.ts | DELETE these | Next.js remnants, not compatible with Vite SPA |
| Brave API | REJECTED | General search engine, not job-specific, adds unnecessary complexity |
| Scrapy | REJECTED | Cannot execute JavaScript, fails on modern job boards |
| DuckDuckGo | REJECTED | No official API, fragile unofficial library, violates ToS |

---

## Architecture Notes

- Frontend runs at: `http://localhost:5173` (Vite dev server)
- Backend runs at: `http://localhost:8000` (uvicorn)
- Backend API docs at: `http://localhost:8000/docs` (auto-generated Swagger)
- Supabase host: `llecitlcvymwiykwskpy.supabase.co`

---

## File Quick Reference

| File | Purpose |
|:---|:---|
| `Frontend/src/supabaseClient.js` | THE Supabase client for frontend (use this) |
| `Backend/app/database.py` | THE Supabase client for backend (use this) |
| `Backend/main.py` | FastAPI entry point with CORS |
| `Frontend/src/App.jsx` | Root component with React Router |
| `Frontend/src/context/AuthContext.jsx` | Auth state management |
| `Frontend/src/middleware/authMiddleware.jsx` | Route protection |
| `docs/PROJECT.md` | About the project |
| `docs/FEATURES.md` | All features (source of truth) |
| `docs/AI_RULES.md` | Rules for AI assistants |
| `docs/ARCHITECTURE.md` | System architecture & file structure |
| `docs/MEMORY.md` | THIS FILE — project state tracker |
