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
- [ ] Save button persists changes back to Supabase , every time save button helps to sync latest matchd jobs

## ### FEATURE 5: Dashboard Layout
- [ ] Fixed left sidebar navigation with:
  - [ ] Logo at top (ApplyBot)
  - [ ] Side Navigation: Home, Profile,Resume,jobs, Application Status.
  ** the home page and jobs are show the sync jobs in same way only diff -
     home- will have synced jobs in list view and based on selected role categories or locations user can filter jobs to be display on list view and also contain profile completation track ,and application graph 
     jobs - will have jobs  in list view (same manner) with only search manner(user can searched by key words, roles, location , and job platform) with sort by and filter based . and also jobs can be synced 
     
  **Application Status ** should have two sub-pages : saved jobs and applied jobs
  - [ ] Bottom section: Billing/Credits (120/300 credits remaining), Profile Settings
  - [ ] User avatar/card at bottom (name + plan badge)
- [ ] Main content area on the right — renders pages based on navigation
- [ ] Clean, modern, responsive design

## ### FEATURE 6: AI Job Search (JSearch API)
- [ ] Backend uses JSearch API (RapidAPI) to search jobs
- [ ] Search parameters: query (role +Experience + skills location), country, date_posted, employment_type
- [ ] Scheduled to run every 5-6 hours automatically (APScheduler)
- [ ] Scraped jobs saved to Supabase `jobs` table
- [ ] Each job record: `job_title`, `job_apply_link`, `job_description`, `job_city`/`job_country`, `source_platform`, `posted_date`,`salary`,`experience`,`jobtype`.
- [ ] Frontend Job List page shows all matched jobs
- [ ] Jobs can be filtered/sorted by platform logos (LinkedIn, Indeed, Naukri, Foundit, Wellfound, Greenhouse, Lever, Workable)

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
