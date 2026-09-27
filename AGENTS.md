# Workspace Rules & Mandatory Guidelines

## STRICT MANDATE: Preserving UI Architecture & Structure Across All Add-Ons

All future pages, components, and feature add-ons for this **AI Job Application Platform** MUST strictly follow the exact same UI structure, visual design language, and layout patterns established in the project.

### 1. Structural Architecture
* **Shared Shell (`AppLayout`)**:
  * Every authenticated feature page MUST use the standard layout (`AppLayout.jsx`).
  * Top navigation bar with:
    - App Logo ("JobHunter AI") with spark badge
    - Navigation tabs for modules (`Overview`, `Job Search`, `Applications Kanban`, `Resume Parser`, `Profile`)
    - Live Supabase connection status indicator
    - User avatar & profile pill
    - Consistent Sign Out button
* **Atmosphere & Page Shell**:
  * Root background: `bg-slate-950 text-slate-100`
  * Fixed ambient glow effects: radial blurred gradients in indigo/violet (`indigo-600/10` to `violet-600/10`)
  * Container constraint: `max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8`

### 2. Standard Page Hierarchy
Every new page/feature add-on must adhere to this uniform 3-tier vertical structure:
1. **Header Banner**: Welcome/Page Title banner with subtitle, quick action buttons, and live refresh trigger.
2. **Key Metric Summary**: 4-column responsive metric grid (`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`) using `bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl rounded-2xl`.
3. **Core Workspace**: 12-column responsive layout:
   * **Main Working Area** (8 columns on `lg`): Tables, Kanban board, Job list, or Document parser.
   * **Side Context Panel** (4 columns on `lg`): Quick filters, candidate profile preview, AI recommendations, or summary stats.

### 3. Component & Design Tokens
* **Cards & Panels**: `rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl`
* **Form Inputs**: `rounded-xl bg-slate-950/60 border border-slate-800 text-white placeholder-slate-500 text-xs focus:ring-1 focus:ring-indigo-500`
* **Primary Buttons**: `bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 rounded-xl`
* **Secondary Buttons**: `bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl`
* **Status Badges**:
  * Success/Applied: `bg-indigo-500/10 text-indigo-400 border border-indigo-500/20`
  * Interview: `bg-emerald-500/10 text-emerald-400 border border-emerald-500/20`
  * Saved/Draft: `bg-slate-800 text-slate-300 border border-slate-700`
  * Rejected: `bg-rose-500/10 text-rose-400 border border-rose-500/20`
* **Job Portal Natural Styling**:
  * Monogram company avatars (`w-9 h-9 rounded-xl bg-slate-800 text-indigo-400`)
  * Icon-tagged metadata (`MapPin`, `Briefcase`, `Clock`, `ExternalLink`)

### 4. Do Not Diverge
* Do NOT introduce light-mode themes or mismatched color palettes.
* Do NOT change card corner radiuses, border styles, or typography from `Inter`.
* Keep the natural job-portal UX (similar to Linear, Wellfound, LinkedIn).
