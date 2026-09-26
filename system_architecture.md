# System Architecture & Design: AI Job Application Agent

This document outlines the technical architecture required to implement the end-to-end workflow for the AI Job Application SaaS.

## 1. High-Level Architecture Diagram

This diagram shows how the different pieces of technology interact to fulfill the 6-step workflow you provided.

```mermaid
graph TD
    %% Frontend (React/Vite)
    subgraph Frontend [Frontend (React + Vite)]
        UI[User Interface]
        AuthUI[Login / Connect LinkedIn]
        UploadUI[Resume Uploader]
        ProfileUI[Profile Completion Form]
        Dashboard[Job List & Kanban Tracker]
    end

    %% Backend API (FastAPI)
    subgraph Backend [Backend API (FastAPI + Python)]
        API[REST API Router]
        Extractor[Profile Extractor Agent]
        Scraper[Job Search Orchestrator]
        ApplyAgent[Auto-Apply Agent]
    end

    %% Third-Party Services
    subgraph Services [External AI & Automation]
        LLM[LLM: OpenAI / Claude]
        Browser[Browserbase (Headless Browser)]
        LinkedInAPI[LinkedIn OAuth API]
    end

    %% Database (Supabase)
    subgraph DB [Database & Auth (Supabase)]
        SupabaseAuth[(Supabase Auth)]
        Postgres[(PostgreSQL DB)]
        Storage[(Blob Storage - Resumes)]
    end

    %% Step 1: Connect / Upload
    AuthUI -->|OAuth Request| LinkedInAPI
    AuthUI -->|Sign In| SupabaseAuth
    UploadUI -->|Save PDF| Storage
    UploadUI -->|Trigger Parsing| API

    %% Step 2 & 3: Extraction & Completion
    API -->|Raw Text| Extractor
    Extractor -->|Parse Text| LLM
    LLM -->|Structured JSON| Extractor
    Extractor -->|Save Profile Data| Postgres
    Postgres -->|Read/Update| ProfileUI

    %% Step 4: AI Job Search
    Dashboard -->|Trigger Search| API
    API -->|Search Criteria| Scraper
    Scraper -->|Control Browser| Browser
    Browser -->|Scrape Jobs| Scraper
    Scraper -->|Save Jobs| Postgres

    %% Step 5: Apply
    Dashboard -->|Manual/Auto Apply| API
    API -->|Job & User Profile| ApplyAgent
    ApplyAgent -->|Auto-fill Forms| Browser
    
    %% Step 6: Tracking
    ApplyAgent -->|Update Status| Postgres
    Postgres -->|Live Updates| Dashboard
```

---

## 2. Component Breakdown based on Workflow

### Step 1: Connect LinkedIn / Upload Resume
*   **LinkedIn OAuth:** We will use Supabase Auth's built-in OAuth providers to allow users to sign in with LinkedIn. This gives us basic profile info.
*   **Resume Upload:** We will use Supabase Storage to securely save the uploaded PDF/DOCX files.

### Step 2: Profile Sync + Detail Extraction
*   **Backend Parsing:** FastAPI receives the uploaded resume. We use a Python library (like `PyMuPDF` or `pdfplumber`) to extract the raw text.
*   **LLM Extraction:** The raw text is sent to an LLM (OpenAI or Claude) with a prompt instructing it to extract structured data (Name, Education, Experience, Skills) and return it in a predictable JSON format.

### Step 3: Complete Missing Details
*   **Validation Logic:** The React frontend checks the JSON profile data returned from the database. If critical fields (like Skills or Experience) are empty, it renders an alert and a form.
*   **Progress Bar:** A simple React state calculation (e.g., `(filled_fields / total_fields) * 100`) displays the "Profile 85% Complete" UI.

### Step 4: AI Job Search with Browserbase
*   **Orchestration:** FastAPI triggers a Python script that commands Browserbase.
*   **Scraping:** Browserbase spins up a cloud browser, navigates to Indeed/LinkedIn, types in the user's skills/location, and extracts the HTML of job listings.
*   **Data Cleaning:** The LLM processes the scraped HTML to extract clean job titles, URLs, descriptions, and salary info, saving them to the Supabase `jobs` table.

### Step 5: Job List + Auto / Manual Apply
*   **The "Auto Apply" Engine:** This is the most complex backend service. When triggered, FastAPI sends the User Profile and the Job URL to Browserbase. The script tells Browserbase to click "Easy Apply" and uses the LLM to map the user's profile data to the specific form fields on the screen.
*   **Manual Apply:** The frontend simply opens the job URL in a new tab (`target="_blank"`) and updates the local status to "In Progress".

### Step 6: Status Tracking + DB Update
*   **Database Updates:** Whether applied manually or via the bot, the backend updates the `status` column in the `applications` table.
*   **Real-time UI:** The React Kanban board fetches these updates and visually moves the job card to the correct column (Applied, In Review, etc.).

---

## 3. Core Database Design (Supabase PostgreSQL)

To make this workflow reality, we need 3 primary tables:

### `UserProfiles` Table
Stores the extracted data from Step 2.
*   `id` (UUID, Primary Key, linked to Auth)
*   `full_name` (String)
*   `headline` (String)
*   `location` (String)
*   `skills` (Array of Strings)
*   `education_json` (JSONB)
*   `experience_json` (JSONB)
*   `profile_score` (Integer, 0-100)

### `Jobs` Table
Stores the jobs scraped in Step 4.
*   `id` (UUID, Primary Key)
*   `title` (String)
*   `company` (String)
*   `job_url` (String)
*   `description` (Text)
*   `source_platform` (String - e.g., 'LinkedIn', 'Indeed')

### `Applications` Table
Tracks the relationship and status (Steps 5 & 6).
*   `id` (UUID, Primary Key)
*   `user_id` (UUID, Foreign Key)
*   `job_id` (UUID, Foreign Key)
*   `status` (Enum: `saved`, `auto_applying`, `applied`, `in_review`, `interview`, `rejected`)
*   `applied_at` (Timestamp)
*   `apply_method` (Enum: `manual`, `auto_easy_apply`, `auto_external`)

---

## 4. API Endpoints (FastAPI)

Your React frontend will call these endpoints to make the workflow happen:

*   `POST /api/profile/upload-resume` -> Triggers extraction (Step 1 & 2)
*   `PUT /api/profile/update` -> Saves manual profile fixes (Step 3)
*   `POST /api/jobs/search` -> Triggers Browserbase scraping (Step 4)
*   `POST /api/applications/auto-apply` -> Triggers the Browserbase apply bot (Step 5)
*   `PATCH /api/applications/{id}/status` -> Updates the Kanban board status (Step 6)
