# UI Design System & Aesthetic Guidelines

## Design Direction & Core Philosophy
All future pages, components, and feature add-ons for the **JobHunter AI / CareerFlow AI** platform must maintain the established dark-mode glassmorphic theme and natural job portal aesthetics. The interface should feel sleek, premium, professional, and intuitive—similar to top modern developer and career platforms (like Linear, Vercel, LinkedIn, and Wellfound).

---

## 1. Color Palette Tokens

* **Page Background**:
  * Base: `bg-slate-950` (`#020617`)
  * Surface / Cards: `bg-slate-900/80` or `bg-slate-900/60` with `backdrop-blur-xl`
  * Secondary Surfaces / Inputs: `bg-slate-950/60` or `bg-slate-900`
* **Borders & Dividers**:
  * Default Borders: `border-slate-800/80` or `border-slate-800`
  * Subtle Top Highlights: `bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent` (1px line)
  * Hover Borders: `hover:border-slate-700`
* **Brand Accents**:
  * Primary Gradient: `from-indigo-600 via-indigo-500 to-violet-600`
  * Primary Button Hover: `hover:from-indigo-500 hover:to-violet-500`
  * Primary Button Shadow: `shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40`
  * Subtle Badges: `bg-indigo-500/10 text-indigo-300 border border-indigo-500/20`
* **Status & Signal Colors**:
  * Success / Active / Ready: Emerald (`bg-emerald-500/10 text-emerald-400 border-emerald-500/20`)
  * Warning / In-Progress: Amber (`bg-amber-500/10 text-amber-400 border-amber-500/20`)
  * Danger / Error: Rose (`bg-rose-500/10 text-rose-300 border-rose-500/20`)
  * Information / AI: Cyan & Violet accents
* **Text Hierarchy**:
  * Headings / Primary: `text-white` or `text-slate-100` (font-semibold or font-bold)
  * Secondary / Body: `text-slate-300` or `text-slate-400`
  * Muted / Captions / Labels: `text-slate-500` (text-xs or text-[11px])

---

## 2. Lighting & Ambient Effects
* Ambient blurred radial glow orbs in the background (`bg-indigo-600/15`, `bg-violet-600/15`, `blur-[130px]`) behind major sections.
* Subtle background grid pattern:
  `bg-[linear-gradient(to_right,#1e293b0f_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0f_1px,transparent_1px)] bg-[size:4rem_4rem]`

---

## 3. Component & Layout Standards

* **Cards & Containers**:
  * Rounded corners: `rounded-2xl` or `rounded-3xl`
  * Padding: `p-5` or `p-6 sm:p-8`
  * Border: `border border-slate-800/80`
* **Form Inputs**:
  * Background: `bg-slate-950/60`
  * Border: `border border-slate-800`
  * Focus: `focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/60`
  * Icons: Lead icon inside input (`Mail`, `Lock`, `User`, `Search`, etc.) in `text-slate-500`
* **Job Portal Specific UI**:
  * Company avatars: Monogram pill or logo thumbnail (`w-9 h-9 rounded-xl bg-slate-800 text-indigo-400`)
  * Status badges: Pill shape with uppercase or capitalized status (`saved`, `applied`, `interview`, `offer`)
  * Clean metadata rows: `text-xs text-slate-400 flex items-center gap-2` with small icon bullets (`MapPin`, `Briefcase`, `Clock`)

---

## 4. Interaction & Feedback Rules
* Hover transitions: `transition-all duration-200`
* Loading state: Subtle animated spinner (`Loader2` or pulse ring) with disabled button states.
* Interactive feedback: Clear, non-intrusive alert banners (`AlertCircle` / `CheckCircle2`) instead of generic browser alerts.
