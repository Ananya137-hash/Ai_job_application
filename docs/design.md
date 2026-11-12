# AppliBot AI — UI/UX Redesign Specification (`design.md`)

> **Status:** Design Blueprint Only (No source files modified)  
> **Scope:** Frontend visual & layout redesign inside the existing `Frontend/` React + Vite SPA, inspired by the AppliBot **Soft Violet** UI preview while preserving 100% of existing dashboard functionality, routes, Supabase integrations, and backend contracts.

---

## 1. Visual Design Inspiration

![AppliBot Soft Violet UI Design Inspiration](./docs/Updated%20UI%20Theme%20Preview%20Infographic.png)

*Reference asset: [`docs/Updated UI Theme Preview Infographic.png`](./docs/Updated%20UI%20Theme%20Preview%20Infographic.png)*

---

## 2. Hard Rules & Architectural Guardrails

Any future implementation derived from this `design.md` **MUST** obey all of the following rules:

1. **Backend Freeze (`Backend/` Untouched):**
   - **DO NOT** open, edit, modify, rename, delete, or create anything inside `Backend/` (or `backend/`).
   - **DO NOT** modify backend APIs, FastAPI endpoints, authentication/JWT verification logic, Supabase PostgreSQL schema/RLS policies, or the LLM/Browserbase inference pipeline.
2. **No Separate Demo Project:**
   - **DO NOT** scaffold a standalone demo app. The redesign lives directly inside the existing `Frontend/` Vite + React application, transforming the existing dashboard and landing pages into the demo aesthetic , not to change the existing texts/headings/steps or information .just change the look/ui .
3. **Reuse Existing Code, Dependencies, Routing & APIs:**
   - Keep all existing routes in `Frontend/src/App.jsx`, auth guards in `Frontend/src/middleware/authMiddleware.jsx`, contexts (`AuthContext.jsx`, `ThemeContext.jsx`), services (`jobsService.js`, `accountService.js`), and helpers (`platforms.js`, `profileCompleteness.js`, `formatSalary.js`).
   - Reuse installed packages from `Frontend/package.json` (`tailwindcss` v4, `@fontsource-variable/inter`, `lucide-react`, `recharts`, `react-day-picker`, `date-fns`, `sonner`, `react-router-dom`) and existing `Frontend/src/components/ui/*` primitives (`card.tsx`, `chart.tsx`, `calendar.tsx`, `table.tsx`, `tabs.tsx`, `badge.tsx`, `progress.tsx`, `dialog.tsx`, `sidebar.tsx`, `skeleton.tsx`, etc.).
   - Follow `docs/AI_RULES.md`: write React components in `.jsx` (JavaScript, not `.tsx`), do **not** manually edit generated shadcn/ui files inside `Frontend/src/components/ui/`, and keep Supabase writes/reads aligned with existing services.
4. **Preserve All Dashboard Functionality:** - must not be break !
   - Do not break onboarding gating (`OnboardingModal.jsx`), 6-hour job caching & manual sync (`getJobsForUser`), platform multi-filtering (`PlatformSelector.jsx`), bookmarking (`toggleJobSaved`), Dual Apply flow (`DualApplyModal.jsx`: Manual vs. AI Auto-Apply with 3/hr rate limit), Missing Fields resume flow (`MissingFieldsModal.jsx`), live status polling (`ApplicationStatusPage.jsx`), profile editing (`ProfilePage.jsx`), resume upload/primary selection/deletion (`ResumePage.jsx`), Google account switching (`changeGoogleAccount`), or 2-step OTP account deletion (`DeleteAccountModal.jsx`).

---

## 3. Existing Frontend Structure Audit

Before redesigning, the existing `Frontend/` codebase was inspected and mapped as follows:

| Layer | Existing Files | Current Behavior to Preserve |
| :--- | :--- | :--- |
| **Theme & Tokens** | `Frontend/src/index.css`, `Frontend/tailwind.config.js`, `Frontend/src/context/ThemeContext.jsx`, `Frontend/src/components/ui/ThemeToggle.jsx` | Currently uses **Corporate Cloud** palette (`#F7F9FC` light bg, `#0B2545` dark bg, `#1D4ED8` primary blue, `#13315C` dark card). `ThemeContext` persists `'applibot-theme'` (`'light'` \| `'dark'`, default `'dark'`) in `localStorage` and toggles `.dark`/`.light` on `document.documentElement`. |
| **Routing & Auth** | `Frontend/src/App.jsx`, `Frontend/src/context/AuthContext.jsx`, `Frontend/src/middleware/authMiddleware.jsx`, `Frontend/src/supabaseClient.js` | Routes: `/`, `/signin`, `/signup`, `/auth/callback`, and protected `/dashboard` nested routes (`index`, `profile`, `jobs`, `resume`, `applications`, `applications/saved`, `applications/applied`, `billing`, `settings`) plus top-level aliases (`/home`, `/jobs`, `/resume`, `/profile`, `/applications`, `/billing`, `/settings`). |
| **Dashboard Shell** | `Frontend/src/components/layout/DashboardLayout.jsx`, `AppSidebar.jsx`, `DashboardHeader.jsx`, `ApplicationStatusTabs.jsx`, `BlankPage.jsx` | Collapsible icon/expanded sidebar (`sidebar_state` cookie), `AppliBot` brand lockup, nav links + expandable `Application Status` submenu (`Saved Jobs`, `Applied Jobs`), `Search Credits` (`180 / 300`), `Billing & Plan`, `Profile Settings`, user footer + `signOut()`, sticky header with breadcrumb, `ThemeToggle`, user dropdown (`changeGoogleAccount`, `DeleteAccountModal`, `Logout`). `DashboardLayout` also evaluates `has_completed_onboarding` and `resumes` count to control `OnboardingModal`. |
| **Home Page** | `Frontend/src/pages/dashboard/HomePage.jsx`, `WelcomeBanner.jsx`, `HomeRightSidebar.jsx`, `JobPreferencesCard.jsx`, `PlatformSelector.jsx` | Loads jobs via `getJobsForUser(user?.id, forceRefresh)`, computes `platformJobCounts`, filters by `selectedPlatforms`, sorts (`match_score`, `salary`, `newest`, `company`), handles save/apply optimism, renders `WelcomeBanner`, `PlatformSelector`, `JobCard` list, `DualApplyModal`, and `HomeRightSidebar` (`JobPreferencesCard`, `calculateProfileCompleteness` circular ring, `Recent Activity`). |
| **Jobs Directory** | `Frontend/src/pages/dashboard/JobsPage.jsx`, `JobCard.jsx`, `JobCardSkeleton.jsx`, `JobsEmptyState.jsx`, `JobsErrorState.jsx` | Full-text search, platform badges (`SUPPORTED_PLATFORMS`), `jobTypeFilter`, `experienceFilter`, `sortBy`, `Sync Jobs`, `JobCard` list, `DualApplyModal`. *(Audit note: `JobCardSkeleton` & `JobsEmptyState` currently hardcode dark `bg-slate-900` classes and must be updated to dual Light/Dark tokens.)* |
| **Resume Vault** | `Frontend/src/pages/dashboard/ResumePage.jsx` | Lists resumes via `GET /api/resume/list/{user_id}` with Supabase fallback + signed preview/download URLs, uploads PDF/DOCX (`POST /api/resume/upload`), sets primary (`POST /api/resume/set-primary`), deletes (`DELETE /api/resume/{id}`). *(Audit note: lower stats/cards/modals hardcode `bg-slate-900`/`text-white` and need Light/Dark theme parity.)* |
| **Applications** | `Frontend/src/pages/dashboard/ApplicationStatusPage.jsx`, `SavedJobsPage.jsx`, `AppliedJobsPage.jsx`, `DualApplyModal.jsx`, `MissingFieldsModal.jsx` | Polls `getUserApplications()` every 10s, filters (`all`, `active`, `missing_info`, `applied`, `failed`), renders status badges (`in_queue`, `scanning`, `missing_info`, `filling`, `applied`, `needs_review`, `failed`), Browserbase session link, `Fill Missing Data` modal, `Resume` (`resumeApplication`), and `Manual Apply` (`recordManualApply`). *(Audit note: these pages/modals currently hardcode dark `bg-slate-900` cards.)* |
| **Profile & Settings** | `Frontend/src/pages/dashboard/ProfilePage.jsx`, `ProfileSettingsPage.jsx`, `BillingCreditsPage.jsx`, `DeleteAccountModal.jsx` | `ProfilePage` has missing-info alert banner + 6-tab editor (`personal`, `summary`, `skills`, `experience`, `education`, `projects`) + live `calculateProfileCompleteness`. `ProfileSettingsPage` handles Google account switching, Sign Out, and `DeleteAccountModal`. `BillingCreditsPage` currently uses `BlankPage`. |
| **Public Pages** | `Frontend/src/pages/LandingPage.jsx`, `SignIn.jsx`, `SignUp.jsx`, `AuthCallback.jsx` | Landing hero (`loopcv-animation.gif`), `#how-it-works`, `#features`, `#demo`, `#faq`, CTA, 5-column footer; Email + Google OAuth sign-in/up. |
| **Legacy / Unused** | `Frontend/src/pages/Dashboard.jsx`, `Frontend/src/components/layout/AppLayout.jsx`, `PagePlaceholder.jsx`, `Frontend/src/components/jobs/ApplyConfirmationModal.jsx` | Not mounted by `App.jsx` active routes; leave untouched or exclude from redesign scope to avoid unnecessary churn. |

---

## 4. Reconciling Visual Inspiration vs. Product Constraints

The reference infographic contains a few illustrative placeholders that conflict with project rules in `docs/FEATURES.md`, `docs/PROJECT.md`, and `Frontend/src/lib/platforms.js`. The redesign resolves these cleanly:

| Infographic Element | Product Constraint (`FEATURES.md` / Codebase) | Design Decision for Implementation |
| :--- | :--- | :--- |
| Hero floating **LinkedIn** chip | `platforms.js` & `FEATURES.md` explicitly exclude LinkedIn from job discovery; active boards are **Greenhouse, Indeed, Naukri, Glassdoor**. | In the Landing hero graphic and Jobs filters, feature **Greenhouse, Indeed, Naukri, and Glassdoor** (4 boards) matching `SUPPORTED_PLATFORMS`. |
| Landing nav **Pricing** link | No Stripe/paid subscription backend in MVP (`PROJECT.md`). | Omit Pricing route or scroll to an informational "Free Forever Tier" FAQ/feature card; keep `Features`, `How it Works`, `Demo`, `FAQ`. |
| Header **Notification Bell** & Settings **Notifications** tab | Push notifications are listed under `NOT FEATURES` in `FEATURES.md`. | Either omit the bell or use it strictly as an in-app **Pending Actions popover** reflecting existing `missingInfoApps` / profile completeness warnings (zero backend changes). In Settings, focus tabs on **General / Account**, **Appearance**, and **Account & Security**. |
| Home **4 KPI Cards**, **Application Overview Donut**, & **Calendar Strip** | `FEATURES.md` previously noted no analytics charts, **however** `recharts` (`^3.8.0`), `react-day-picker` (`^10.0.1`), `date-fns` (`^4.4.0`), `ui/chart.tsx`, and `ui/calendar.tsx` are already installed in `Frontend/`. | Render the 4 KPI cards (`Total Matches`, `Applied Jobs`, `Saved Jobs`, `Avg. Match Score`) and `Application Overview` donut purely from client-side state (`jobs` from `getJobsForUser` + `applications` from `getUserApplications`) with **zero new APIs**; keep existing `PlatformSelector`, `JobCard` list, `JobPreferencesCard`, and `ProfileCompleteness` right below/beside so no existing functionality is removed. |
| Resume **92% ATS Score & Suggestions (3)** | Resume parsing does not compute a separate ATS score endpoint. | Power the radial gauge and suggestion list using the existing **`calculateProfileCompleteness(profile)`** (`score` + `recommendedSteps`) and extracted `parsed_data?.skills` count from the primary resume! |
| Hex code typos in AI infographic (`#7CASED`, `#FB7PPF`, `#AB55F7`, `#F5560B`) | Infographic was AI-generated, introducing minor glyph artifacts in hex labels. | Normalize to clean, accessible CSS tokens matching the actual visual swatches shown in the image (see Section 5). |

---

## 5. Design System & Token Specification (**Soft Violet**)

### 5.1 Color Palette Migration (`Frontend/src/index.css`)

| Semantic Token | Current (`Corporate Cloud`) | Target Light Mode (`Soft Violet`) | Target Dark Mode (`Obsidian Violet`) | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `--background` | `#F7F9FC` / `#0B2545` | `#F8F7FF` | `#0F0D1A` | Page canvas background |
| `--card` / `--surface` | `#FFFFFF` / `#13315C` | `#FFFFFF` | `#181528` | Cards, panels, modals, table surfaces |
| `--popover` | `#FFFFFF` / `#13315C` | `#FFFFFF` | `#1E1A33` | Dropdowns, tooltips, popovers |
| `--sidebar` | `#FFFFFF` / `#081D37` | `#FFFFFF` | `#131122` | Fixed/collapsible left navigation rail |
| `--primary` | `#1D4ED8` | `#7C3AED` | `#8B5CF6` | Primary CTAs, active nav states, progress bars |
| `--primary-hover` | `#1E40AF` | `#6D28D9` | `#7C3AED` | Button hover states |
| `--secondary` | `#EEF2F7` / `#1E3A5F` | `#F3E8FF` | `#241F3D` | Soft violet pills, active nav tint, subtle fills |
| `--secondary-accent` | — | `#A855F7` → `#EC4899` | `#A78BFA` → `#F472B6` | Optional gradient highlights & donut chart segments |
| `--accent` (Warm) | `#E0EBF7` | `#F59E0B` | `#FBBF24` | Match badges (`64% Match`), star suggestions, warnings |
| `--foreground` | `#0B2545` / `#F7F9FC` | `#1F2937` | `#F8F7FF` | Primary headings & body copy |
| `--muted-foreground` | `#475569` / `#8DA9C4` | `#6B7280` | `#A19EB8` | Subtitles, metadata, timestamps |
| `--border` / `--input` | `#D1DDEB` / `rgba(141,169,196,0.22)` | `#E9E5F5` | `rgba(167, 139, 250, 0.18)` | Card & input 1px hairlines |
| `--chart-1..5` | Blues/Slates | `#7C3AED`, `#06B6D4`, `#F59E0B`, `#EC4899`, `#10B981` | `#8B5CF6`, `#22D3EE`, `#FBBF24`, `#F472B6`, `#34D399` | Recharts donut & progress strokes |

### 5.2 Typography, Shape & Elevation

- **Font Family:** Keep `@fontsource-variable/inter` (`'Inter Variable', sans-serif`) already loaded in `Frontend/src/index.css`; optionally configure `--font-heading` with `'Poppins', 'Inter Variable', sans-serif` for hero/page display titles (`font-bold` / `font-extrabold`, `tracking-tight`).
- **Radii:**
  - Cards & Bento Containers: `rounded-2xl` (`16px`) or `rounded-3xl` (`24px` for hero/modals)
  - Buttons & Inputs: `rounded-xl` (`12px`)
  - Filter Chips, Status Badges & Skill Tags: `rounded-full` or `rounded-lg` (`8px`)
- **Shadows (Light Mode):** Soft violet-tinted ambient lift `shadow-[0_4px_24px_-4px_rgba(124,58,237,0.08)]` with subtle `border border-[#E9E5F5]`.
- **Shadows (Dark Mode):** Clean border contrast `border-violet-400/15` on `#181528` surface over `#0F0D1A` canvas, eliminating mismatched `bg-slate-900` / `bg-[#0B2545]` inconsistencies.
- **Dual-Theme Rule:** Replace all remaining hardcoded dark-only utility classes (`bg-slate-900`, `bg-slate-950`, `text-white`, `border-slate-800`) found in `JobCardSkeleton.jsx`, `JobsEmptyState.jsx`, `ResumePage.jsx`, `ApplicationStatusPage.jsx`, `SavedJobsPage.jsx`, `AppliedJobsPage.jsx`, `ProfilePage.jsx`, `DualApplyModal.jsx`, `MissingFieldsModal.jsx`, and `OnboardingModal.jsx` with semantic tokens (`bg-card`, `text-foreground`, `border-border`, or paired `bg-white dark:bg-[#181528]`).

### 5.3 Key UI Component Styles (Matching Style Guide Panel)

- **Primary Button:** `bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] text-white rounded-xl font-semibold shadow-md shadow-violet-600/20` (with optional subtle `from-[#7C3AED] to-[#A855F7]` gradient for hero & main apply CTAs).
- **Secondary Button:** `bg-white dark:bg-[#241F3D] border border-violet-200 dark:border-violet-500/30 text-[#7C3AED] dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 rounded-xl font-medium`.
- **Bookmark Toggle Button:** Square `rounded-xl` icon button; active state filled in Soft Violet (`bg-violet-500/10 text-[#7C3AED] border-violet-500/30`).
- **Status Pills:**
  - `applied`: Emerald soft pill (`bg-emerald-500/12 text-emerald-700 dark:text-emerald-300`)
  - `in_queue` / `scanning` / `filling`: Cyan/Blue soft pill (`bg-sky-500/12 text-sky-700 dark:text-sky-300`)
  - `missing_info` / `needs_review`: Amber soft pill (`bg-amber-500/15 text-amber-700 dark:text-amber-300`)
  - `failed`: Rose soft pill (`bg-rose-500/12 text-rose-700 dark:text-rose-300`)

---

## 6. Screen-by-Screen Redesign Blueprint

### 6.1 Global Shell (`DashboardLayout.jsx`, `AppSidebar.jsx`, `DashboardHeader.jsx`)

- **Sidebar (`AppSidebar.jsx`):**
  - Keep `collapsible="icon"`, `sidebar_state` cookie logic, and all existing `NavLink` routes.
  - **Brand Header:** Soft Violet gradient `36x36` rounded-xl icon (`Sparkles`) + `AppliBot` title + `AI Job Search & Tracker` violet subtitle.
  - **Active Nav Pill:** Replace `#1D4ED8` blue tint with `bg-[#7C3AED]/10 dark:bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/20`.
  - **Application Status Group:** Keep collapsible `Saved Jobs` and `Applied Jobs` nested links with left violet indicator line.
  - **Footer Credits Widget:** Retain `Search Credits` (`180 / 300`) card with violet gradient progress bar (`from-[#7C3AED] to-[#A855F7]`) and `Manage ↗` link to `/dashboard/billing`, followed by `Billing & Plan`, `Profile Settings`, user avatar chip, and `Sign Out` button.
- **Header (`DashboardHeader.jsx`):**
  - Sticky frosted header (`bg-white/80 dark:bg-[#0F0D1A]/85 backdrop-blur-xl border-b border-border`).
  - Left: `SidebarTrigger` + clean route breadcrumb.
  - Right: Optional missing-info indicator icon (navigates to `/dashboard/applications` or `/dashboard/profile` if `missingInfoApps` exist), `ThemeToggle`, and the existing User Pill (`Avatar + displayName + ChevronDown`) dropdown retaining **Profile Settings**, **Candidate Profile**, **Change Login Google Account**, **Delete Account...**, and **Logout**.

### 6.2 Public Landing & Auth (`LandingPage.jsx`, `SignIn.jsx`, `SignUp.jsx`)

- **Landing Page (`LandingPage.jsx`):**
  - Sticky top bar: Brand logo, `Features`, `How it Works`, `Demo`, `FAQ`, `ThemeToggle`, `GitHub`, and `Sign in` / `Get Started ->` (`bg-[#7C3AED]`).
  - **Hero Section:**
    - Left column: `"Smart job tracking"` highlighted in Soft Violet (`text-[#7C3AED] dark:text-[#A78BFA]`) + `"for modern candidates"`, concise subtitle, `Get Started Free ->` primary CTA (`/signup` or `/dashboard`), and `Watch Demo` secondary button (smooth-scrolls to `#demo`). Below CTAs: 3 checkmarks (`No credit card required`, `Setup in 2 minutes`, `Free forever tier`).
    - Right column: Soft radial lavender aura behind an interactive/framed illustration card showcasing `loopcv-animation.gif` surrounded by floating board badges for the 4 active portals (**Greenhouse**, **Indeed**, **Naukri**, **Glassdoor**).
    - Hero bottom strip: 4 compact feature cards (`Multi-Platform Search`, `ATS Resume Matching`, `Auto Application Tracking`, `AI-Powered Insights`).
  - Keep `#how-it-works`, `#features`, `#demo` (updated with Soft Violet ATS Match Radar preview), `#faq`, bottom CTA banner, and 5-column footer completely intact.
- **Auth Pages (`SignIn.jsx`, `SignUp.jsx`, `authMiddleware.jsx`):**
  - Restyle split showcase card, inputs, focus rings (`focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]`), Google OAuth button, and `ProtectedRoute`/`PublicOnlyRoute` loading spinners to use Soft Violet Light/Dark tokens.

### 6.3 Dashboard Home (`HomePage.jsx`, `WelcomeBanner.jsx`, `HomeRightSidebar.jsx`, `JobPreferencesCard.jsx`)

Reorganize `HomePage.jsx` into a high-clarity bento layout inspired by the top-right preview while keeping **every existing control and feed**:

1. **Top Greeting Header (`WelcomeBanner.jsx`):**
   - `Good morning, {displayName} 👋` (with `{displayName}` highlighted in `#7C3AED` / `#A78BFA`) + subtitle.
   - Right buttons: `Sync Jobs` (secondary pill) and `Browse All Jobs ->` (Soft Violet primary CTA linking to `/dashboard/jobs`).
2. **4-Card KPI Strip (Derived Client-Side — Zero New API Calls):**
   - **Total Matches:** `jobs.length` (from `getJobsForUser`)
   - **Applied Jobs:** `appliedCount` (or `applications.length` from `getUserApplications`)
   - **Saved Jobs:** `savedCount`
   - **Avg. Match Score:** `Math.round(avg(jobs.map(j => j.match_score))) || 0`%
3. **Overview Bento Row (3-Column Grid on `lg+`):**
   - **Card 1 — Application Overview (Donut Chart):** Uses `recharts` (`PieChart`, `Pie`, `Cell`, `ResponsiveContainer`) via `src/components/ui/chart.tsx` showing total applications in center (`{applications.length} Applications`) and legend counts (`Applied`, `In Progress / Scanning`, `Needs Info / Review`, `Failed`). Shows clean empty prompt if 0 applications exist.
   - **Card 2 — Recent Activity:** Reuses `recentActivities` + default milestones, with `View All ->` link to `/dashboard/applications`.
   - **Card 3 — Week Calendar + Quick Readiness:** Compact week/month strip (`date-fns` / `ui/calendar.tsx`) highlighting today's date, paired cleanly with the existing **`Profile Completeness`** ring (`calculateProfileCompleteness(profile)`) and **`Edit Candidate Profile ↗`** link.
4. **Main Workspace Split (`lg:grid-cols-12`):**
   - **Left (`lg:col-span-8`):** Existing `syncWarning` banner + **`PlatformSelector`** (`Greenhouse`, `Indeed`, `Naukri`, `Glassdoor`, `All Boards`) with Soft Violet selected border/ring + **`Top Job Matches`** header, `sortBy` dropdown, and `JobCard` list wired to `handleSaveToggle` and `DualApplyModal`.
   - **Right (`lg:col-span-4 lg:sticky lg:top-24`):** **`JobPreferencesCard`** (`All India (Any City)`, `QUICK_CITIES`, custom city input, `JOB_TYPE_OPTIONS`, auto-saving to Supabase `profiles` and calling `handlePreferencesUpdated`) + `Profile Completeness` card if placed in sidebar.

### 6.4 Jobs Directory (`JobsPage.jsx`, `JobCard.jsx`)

- **Filter Toolbar (`JobsPage.jsx`):**
  - Rounded search input (`Search job title, company, keyword...`), secondary filter toggle/controls for `jobTypeFilter` & `experienceFilter`, and `sortBy` dropdown (`Highest Match %`, `Salary`, `Recently Posted`, `Company A-Z`).
  - Horizontal pill tabs matching the infographic: `All Boards ({jobs.length})` (active Soft Violet gradient pill) + `Greenhouse ({count})`, `Indeed ({count})`, `Naukri ({count})`, `Glassdoor ({count})` with platform logos from `SUPPORTED_PLATFORMS`.
  - Results count header (`{filteredJobs.length} job matches`) + `Reset Filters` action.
- **Redesigned Job Card (`JobCard.jsx`):**
  - Pure Light (`#FFFFFF`) / Obsidian (`#181528`) card with subtle `1px` border and top violet hover highlight.
  - Top row: Company logo/monogram avatar, job title, company name + verified icon + platform pill (`getPlatformMeta`), amber/violet `{matchScore}% Match` pill + bookmark toggle button.
  - Thin gradient match progress bar (`from-[#7C3AED] to-[#A855F7]` or score-coded).
  - Compact inline metadata chips: Location, `formatSalary(job.salary)`, Job Type, Experience Level.
  - 2-line description preview + skill chips (`tags.slice(0, 5)` + `+N more`).
  - Bottom action bar: `Open Job URL to Apply ↗` Soft Violet primary button triggering `DualApplyModal`.

### 6.5 Resume Vault (`ResumePage.jsx`)

- **Header:** `Resume` / `Resume Vault` title, subtitle, and `Upload New Resume` Soft Violet button (`#open-upload-resume-btn`).
- **Primary Resume Hero Card (Matching Infographic Center Card):**
  - Displays the active primary resume (`primaryResume.file_name`, file size via `formatFileSize`, upload date via `formatDate`, green `Active` / `Primary for Auto-Apply` pill, `Preview / Download` signed URL button, and delete menu).
- **ATS / Profile Readiness Card (Matching Infographic Gauge + Suggestions):**
  - Left: Semicircular/radial SVG gauge showing `calculateProfileCompleteness(profile).score`% (`Profile Readiness / ATS Match`) plus extracted skills count from `primaryResume.parsed_data?.skills`.
  - Right: `Suggestions ({recommendedSteps.length})` list powered directly by `calculateProfileCompleteness(profile).recommendedSteps` (e.g., missing skills, summary, experience, or links) with quick link to `/dashboard/profile`.
- **All Uploaded Documents List & Modals:**
  - Clean dual-theme cards for alternate resumes with `Set as Primary` (`handleSetPrimary`), `Preview / Download`, and `Delete` (`setDeleteTarget`).
  - Restyle the drag-and-drop Upload Modal and Delete Confirmation Modal with Soft Violet tokens and full Light/Dark support.

### 6.6 Application Status Board (`ApplicationStatusPage.jsx`, `SavedJobsPage.jsx`, `AppliedJobsPage.jsx`, `ApplicationStatusTabs.jsx`)

- **Header & Sub-page Switcher:**
  - Title + `Refresh` button + `ApplicationStatusTabs` (`Saved Jobs` \| `Applied Jobs` styled with Soft Violet active pill).
- **Status Filter Pills (`ApplicationStatusPage.jsx`):**
  - Pill buttons with counts: `All ({applications.length})`, `Active / Queue`, `Missing Profile Info`, `Successfully Applied`, `Failed / Needs Review`.
- **Desktop Table & Mobile Cards (Matching Infographic Table Layout):**
  - Use `src/components/ui/table.tsx` styling (or responsive grid table) on `md+` screens with columns: **Job Title**, **Company**, **Platform** (with logo), **Status** (color-coded pill badge), **Date** (`Applied On` / `Queued`), and **Actions** (`Fill Missing Data` -> `MissingFieldsModal`, `Resume` -> `resumeApplication`, `Manual Apply` -> `recordManualApply`, `Session ↗` -> `https://browserbase.com/sessions/{browserbase_session_id}`).
  - Collapse gracefully into clean stacked cards on mobile viewports (`< md`).
- **Saved & Applied Sub-pages (`SavedJobsPage.jsx`, `AppliedJobsPage.jsx`):**
  - Update empty state cards and headers from `bg-slate-900/60` to Light/Dark Soft Violet surfaces while preserving `JobCard` and `DualApplyModal` wiring.

### 6.7 Profile (`ProfilePage.jsx`) & Settings (`ProfileSettingsPage.jsx`, `BillingCreditsPage.jsx`)

- **Profile (`ProfilePage.jsx`):**
  - Preserve the top `missingInfoApps` alert banner (`Fill Missing Data` + `Resume Directly`).
  - **2-Card Summary Header (Matching Infographic Bottom-Left):**
    - Left Identity Card: Circular/squircle violet avatar (`A`), `full_name`, `email`, `scoreBadge`, `Profile Completeness` ring, and `Save Changes` Soft Violet button.
    - Right Quick Preferences & Overview Card: Displays `job_categories` (Preferred Roles), `location`, `headline`, `experience_years`, and quick link/sync with tabs below.
  - **Tabbed Editor:** Keep all 6 existing tabs (`Personal & Roles`, `Summary`, `Skills & Tech`, `Experience`, `Education`, `Projects & Certs`) and all form fields/handlers unchanged, updating dark-only `bg-slate-900` containers to dual-theme `bg-white dark:bg-[#181528]` cards.
- **Settings (`ProfileSettingsPage.jsx`):**
  - Two-column settings shell (left vertical sub-nav + right content cards):
    - **Appearance Card (New UI Control Wired to `ThemeContext`):** Interactive `Light`, `Dark`, and optional `System` theme selector cards calling `setTheme(...)` (`ThemeContext.jsx` can optionally add `'system'` listener via `prefers-color-scheme`), plus optional accent swatch preview using CSS custom properties.
    - **General / Account & Authentication Card:** Existing Google profile card + `Change Login Google Account` (`changeGoogleAccount()`).
    - **Session Management Card:** `Sign Out / Logout` (`signOut()`).
    - **Danger Zone Card:** `Delete Account` triggering existing 2-step OTP `DeleteAccountModal.jsx`.
- **Billing & Plan (`BillingCreditsPage.jsx`):**
  - Replace `BlankPage` placeholder with a clean **UI-only** Credits & Plan card matching the sidebar (`180 / 300 Search & Auto-Apply Credits`, Free Forever Tier overview, and hourly 3/hr AI auto-apply safety cap explanation from `FEATURES.md`) — no payment/Stripe integration.

### 6.8 Automation & Onboarding Modals (`DualApplyModal.jsx`, `MissingFieldsModal.jsx`, `OnboardingModal.jsx`, `DeleteAccountModal.jsx`)

- Update modal backdrops, borders, gradient top bars (`from-[#7C3AED] via-[#A855F7] to-[#EC4899]`), and button accents from Indigo/Blue to Soft Violet.
- Convert `DualApplyModal`, `MissingFieldsModal`, and `OnboardingModal` from dark-only `bg-slate-900` to Light/Dark theme-aware surfaces (`bg-white dark:bg-[#181528] text-foreground border-border`) while keeping every validation check, rate-limit banner, scrollable missing-field input list, and submit flow intact.

---

## 7. Implementation Map (Files to Touch vs. Files to Keep Frozen)

### Files Allowed for Future UI Implementation
- `Frontend/src/index.css` — Soft Violet Light & Dark CSS custom properties
- `Frontend/src/context/ThemeContext.jsx` — *(optional)* add `'system'` preference support alongside `'light'` / `'dark'`
- `Frontend/src/components/ui/ThemeToggle.jsx` — Soft Violet styling
- `Frontend/src/components/layout/DashboardLayout.jsx`, `AppSidebar.jsx`, `DashboardHeader.jsx`, `ApplicationStatusTabs.jsx`
- `Frontend/src/components/dashboard/WelcomeBanner.jsx`, `HomeRightSidebar.jsx`, `JobPreferencesCard.jsx`, `DeleteAccountModal.jsx`
- `Frontend/src/components/jobs/PlatformSelector.jsx`, `JobCard.jsx`, `JobCardSkeleton.jsx`, `JobsEmptyState.jsx`, `JobsErrorState.jsx`, `DualApplyModal.jsx`, `MissingFieldsModal.jsx`
- `Frontend/src/components/onboarding/OnboardingModal.jsx`
- `Frontend/src/middleware/authMiddleware.jsx` — Soft Violet loading state colors only
- `Frontend/src/pages/LandingPage.jsx`, `SignIn.jsx`, `SignUp.jsx`
- `Frontend/src/pages/dashboard/HomePage.jsx`, `JobsPage.jsx`, `ResumePage.jsx`, `ApplicationStatusPage.jsx`, `SavedJobsPage.jsx`, `AppliedJobsPage.jsx`, `ProfilePage.jsx`, `ProfileSettingsPage.jsx`, `BillingCreditsPage.jsx`

### Files That MUST Remain Frozen / Untouched
- `Backend/**` *(strictly off-limits — never open, modify, rename, delete, or create files here)*
- `Frontend/src/components/ui/*.tsx` *(generated shadcn/ui primitives — do not manually edit per `docs/AI_RULES.md`)*
- `Frontend/src/supabaseClient.js`
- `Frontend/src/context/AuthContext.jsx`
- `Frontend/src/services/jobsService.js`, `Frontend/src/services/accountService.js`
- `Frontend/src/lib/platforms.js`, `Frontend/src/lib/profileCompleteness.js`, `Frontend/src/lib/formatSalary.js`
- `Frontend/src/App.jsx` *(keep all routes & aliases intact)*

---

## 8. Verification Checklist (For When Implementation Runs)

- [ ] `git status` confirms **zero** changes inside `Backend/` and **zero** separate demo folders created.
- [ ] `Frontend`: `npm run build` and `npm run lint` succeed with 0 errors.
- [ ] All 9 dashboard routes + `/`, `/signin`, `/signup` render cleanly in both **Light (`#F8F7FF`)** and **Dark (`#0F0D1A`)** themes with no unstyled `bg-slate-900` bleed in Light mode.
- [ ] Existing end-to-end flows work identically: Onboarding upload gate, Sync Jobs (6h cache), Platform filtering (Greenhouse, Indeed, Naukri, Glassdoor), Job Preferences auto-save, Save/Unsave job, Dual Apply (Manual & AI Auto-Apply + 3/hr rate limit), Missing Fields modal save & resume, Application Status polling & Browserbase links, Resume set-primary/delete, Profile edit/save, Google account switch, and Delete Account OTP modal.
