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

## Next Steps 📋

- [ ] Browserbase integration for headless auto-apply automation
- [ ] Application pipeline Kanban board drag-and-drop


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
