# Rules for AI

This document dictates the behavior and strict guidelines for any AI coding assistant (like Cursor, Copilot, Antigravity, or Claude) when working on this project. 

## Project Context
- **Frontend:** React (JSX, NOT TypeScript for components) + Vite + Tailwind CSS v4 + shadcn/ui
- **Backend:** Python + FastAPI
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **Job API:** JSearch (RapidAPI)/brave api free key
- **AI:** OpenAI / Claude /gemini 
- **Automation:** Browserbase

**Key existing files:**
- Frontend Supabase client: `Frontend/src/supabaseClient.js` (uses `@supabase/supabase-js`, NOT `@supabase/ssr`)
- Backend Supabase client: `Backend/app/database.py` (uses `python-dotenv` + `supabase-py`)
- Backend env: `Backend/.env` (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JSEARCH_API_KEY, etc.)
- Frontend env: `Frontend/.env` (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY,etc)

---

## 1. General Behavior Rules
- after getting promt Always explain WHAT you are doing, WHY you are doing it, and WHAT knowledge is required — the user is learning.
- Never silently change or delete existing code without explaining why.
- Do not add features that are not in the `FEATURES.md` file.
- Do not hallucinate or invent APIs, libraries, or endpoints that don't exist.
- Before creating a new file, check if a similar file already exists.
- Always preserve existing comments and documentation.
- If unsure about the user's intent, ASK — don't assume.

## 2. Frontend Rules (React + Vite)
- Use `.jsx` file extension (NOT `.tsx`) for React components.
- Use JavaScript, NOT TypeScript for component logic (some config files may be `.ts` — that's OK).
- Use functional components with hooks (`useState`, `useEffect`, `useContext`).
- Use Tailwind CSS utility classes for styling — no separate CSS files per component.
- Import Supabase from `../supabaseClient.js` — do NOT create a new client.
- Do NOT use `@supabase/ssr` — this is NOT a Next.js project.
- Do NOT use `process.env` — use `import.meta.env` for Vite env variables.
- All env variables must start with `VITE_`.
- Use React Router for navigation (not file-based routing).
- Reusable UI components go in `src/components/`.
- Page-level components go in `src/pages/`.
- shadcn/ui components are in `src/components/ui/` — do not modify these.
- Use `lucide-react` for icons.
- Handle loading states and error states in every component that fetches data.

## 3. Backend Rules (Python + FastAPI)
- Use async functions where possible (FastAPI supports async/await).
- All database operations go through `app/database.py` — import supabase from there.
- Never expose the `service_role` key in API responses or logs.
- Use Pydantic models for request/response validation.
- Enable CORS for `http://localhost:5173` (Vite dev server).
- Keep route handlers thin — put business logic in service files.
- Use `python-dotenv` to load environment variables from `Backend/.env`.
- Virtual environment is at `Backend/venv/` — always activate before installing packages.
- All new packages must be added to `requirements.txt` via `pip freeze > requirements.txt`.

## 4. Database Rules (Supabase)
- Always use Row Level Security (RLS) — never allow unrestricted access.
- Frontend uses the `anon` key — it can only access data belonging to the logged-in user.
- Backend uses the `service_role` key — it has admin access (be careful).
- Never store sensitive data (passwords, keys) in the database — use `.env` files.
- Use UUID for primary keys.
- Always add `user_id` foreign key to user-specific tables.
- Use JSONB columns for flexible/nested data (like `education_json`, `experience_json`).

## 5. File & Folder Rules
- Do NOT create files in `node_modules`, `venv`, or `__pycache__`.
- Do NOT commit `.env` files to git.
- Keep Frontend and Backend as separate, independent folders.
- Do NOT mix Python code in the Frontend folder or React code in the Backend folder.
- Test files should be prefixed with `test_` and are temporary — delete after verification.

## 6. Security Rules
- NEVER print or log API keys, tokens, or passwords.
- NEVER expose `service_role` key to the frontend.
- Always validate user authentication server-side before performing sensitive operations.
- Use parameterized queries — never concatenate user input into SQL.
- Validate file uploads (type, size) before processing.

## 7. Communication Rules
- When explaining steps, always use the format: WHAT → WHY → HOW.
- Use code blocks with language identifiers (e.g., `python`, `jsx`, `sql`).
- When suggesting a command, specify which folder/terminal to run it in.
- If a step requires the user to do something in the browser (like Supabase dashboard), say so clearly.
- Do not overwhelm the user with too many steps at once — break work into phases.
