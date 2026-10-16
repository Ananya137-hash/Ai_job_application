# AI Job Application Agent (AppliBot) - About the Project

## Project Overview
AppliBot AI is a Full-Stack AI-powered SaaS application designed to automate and streamline the entire job application workflow for job seekers, from resume uploading to tracking application statuses. By leveraging AI and automated browser actions, it significantly reduces the manual effort required in finding and applying for jobs.

## Problem Statement
Job hunting is extremely tedious and time-consuming—especially for freshers (recent graduates with no experience). Users waste hours every day:
- Manually searching multiple job platforms (LinkedIn, Indeed, Naukri, Glassdoor,and so on).
- Filling the same information repeatedly on application forms.
- Losing track of which jobs they've applied to.
- Not knowing if their resume/profile is complete enough.
- Missing relevant job postings because they can't monitor all platforms.

## Goal
Build a comprehensive system that automates the job application workflow. The user should be able to:
1. Upload their resume (PDF/DOCX) and/or connect LinkedIn.
2. Have AI extract and structure their profile data.
3. Get notified of missing/incomplete profile details.
4. Let AI search for matching jobs across multiple platforms automatically.
5. Choose to auto-apply (AI fills forms) or manually apply.
6. Track every application's status in a visual dashboard (Kanban-style).

## Target User
- **Primary Persona:** A recent graduate / fresher with little to no professional experience.
- They need to apply to 30-50+ jobs per week.
- They may not know about advanced job boards or application strategies.
- They want to save time and improve their success rate.
- They want to stay in control (decide which jobs to apply to).

## Value Proposition
- **Time Savings:** Saves 10+ hours/week on job searching and applications.
- **Smart Matching:** AI finds highly relevant jobs using profile matching.
- **Profile Validation:** Validates profile completeness before auto-applying.
- **Real-Time Tracking:** Never lose status of any application with an intuitive dashboard.
- **User Control:** Users choose preferences, review matches, and decide how to apply.

## Tech Stack Summary
- **Frontend:** React (JavaScript) + Vite + Tailwind CSS v4 + shadcn/ui + Lucide Icons + Recharts
- **Backend:** Python + FastAPI (lightweight, async, ideal for AI tasks)
- **Database & Auth:** Supabase (PostgreSQL + Authentication + Blob Storage for resumes)
- **Job Discovery:** RapidAPI (`jobs-search-api.p.rapidapi.com` for Indeed, Naukri, Glassdoor) + Greenhouse public boards API
- **AI/LLM:** Gemini / OpenAI / Claude — for resume parsing, profile extraction, and form field mapping
- **Browser Automation:** Browserbase (cloud headless browser) + Stagehand (AI web navigation helper)
- **Background Orchestration:** FastAPI BackgroundTasks + ConcurrencyManager (native asynchronous task execution with per-user serial browser locks)
- **Version Control:** Git + GitHub

## What's In Scope
- Resume upload and automated profile data extraction via AI.
- Automated missing profile data notifications, pre-apply field validation, and interactive Missing Fields Dialog with direct database persistence.
- Suggest jobs from different platforms based on user profile & preferences (India focus).
- Automated job search across multiple platforms using RapidAPI (Indeed, Naukri, Glassdoor) & Greenhouse boards.
- Dual Apply workflow: Manual Apply (external link) vs AI Auto-Apply.
- Rate limiting: AI Auto-Apply capped at 3 applications/hour per user to protect candidate accounts against anti-bot triggers.
- Background asynchronous execution via native FastAPI BackgroundTasks with serial concurrency (1 browser task at a time per user).
- Form scanning, field detection, and platform schema caching (Greenhouse, naukri, indeed, glassdoor).
- Form auto-filling capability via headless browser automation (Browserbase + Stagehand).
- Application status tracking with lifecycle states (In Queue, Scanning, Missing Info, Filling, Applied, Needs Review, Failed).
- User preference management for job matching and application control.

## What's NOT In Scope
- Payment/billing integration (Stripe) — not building actual subscription billing.
- Automated interview scheduling or mock interviews.
- Mobile app (native iOS/Android) — this is a web-only SaaS.
- Multi-user team collaboration features.
- Admin dashboard for managing multiple users.
- Real-time chat or messaging system.
- LinkedIn data scraping (official OAuth only).
- Building a custom search engine crawler.
- Supporting non-English job markets in MVP.
