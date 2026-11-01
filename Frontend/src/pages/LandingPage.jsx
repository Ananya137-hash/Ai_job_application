import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import ThemeToggle from '../components/ui/ThemeToggle'
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  Target,
  Layers,
  Search,
  ChevronDown,
  Check,
  FileText,
  User,
  ShieldCheck,
  Sun,
  Moon,
  Mail,
  Globe,
  Briefcase,
  UploadCloud
} from 'lucide-react'

// Lightweight inline brand SVG icons
function GithubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}

function LinkedinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function TwitterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  )
}

// Aliases for compatibility
const Github = GithubIcon
const Linkedin = LinkedinIcon
const Twitter = TwitterIcon

// ============================================================================
// 🔗 USER REDIRECT LINKS - EDIT YOUR EMAIL & GITHUB HERE:
// ============================================================================
const GITHUB_PROFILE_URL = 'https://github.com/Ananya137-hash'
const GITHUB_REPO_URL = 'https://github.com/Ananya137-hash/Ai_job_application'
const CONTACT_EMAIL = 'mailto:sinhananya0193@gmail.com'
const LINKEDIN_URL = 'https://www.linkedin.com/in/ananya-sinha-mahapatra-9628b5247/'

export default function LandingPage() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(null)

  const platforms = [
    { name: 'Greenhouse', status: 'Direct Portal', color: 'text-[#1D4ED8] bg-[#1D4ED8]/10 border-[#1D4ED8]/20' },
    { name: 'Lever', status: 'Verified Listings', color: 'text-[#1D4ED8] bg-[#1D4ED8]/10 border-[#1D4ED8]/20' },
    { name: 'Workable', status: 'Direct Links', color: 'text-sky-500 bg-sky-500/10 border-sky-500/20' },
    { name: 'Indeed', status: 'Curated Feeds', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { name: 'Glassdoor', status: 'Verified Feed', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { name: 'Naukri', status: 'Direct Links', color: 'text-[#8DA9C4] bg-[#8DA9C4]/10 border-[#8DA9C4]/20' }
  ]

  const faqs = [
    {
      q: 'How does AppliBot discover matching job listings?',
      a: 'AppliBot indexes verified job postings across Greenhouse, Lever, Indeed, and top company portals. You can filter by role, location, salary, and platform directly within your dashboard.'
    },
    {
      q: 'How does the ATS Match Score work?',
      a: 'When you upload your resume or build your candidate profile, our analysis engine evaluates key skills, keywords, and qualifications against recruiter requirements and ranks opportunities by relevance.'
    },
    {
      q: 'Can I track applications I have already submitted?',
      a: 'Yes! The Application Status dashboard allows you to categorize and track your saved and applied roles so you never lose track of a follow-up.'
    },
    {
      q: 'Is my resume and personal profile data secure?',
      a: 'All candidate profiles, uploaded documents, and saved jobs are securely stored in our database with strict Security (RLS) policies.'
    }
  ]

  return (
    <div className="min-h-screen w-full bg-[#F7F9FC] dark:bg-[#0B2545] text-[#0B2545] dark:text-[#F7F9FC] flex flex-col relative selection:bg-[#1D4ED8]/20 selection:text-[#1D4ED8] font-sans overflow-x-hidden transition-colors duration-200">

      {/* Subtle Corporate Ambient Lighting */}
      <div className="fixed top-[-5%] left-1/4 w-[600px] h-[300px] bg-[#1D4ED8]/5 dark:bg-[#1D4ED8]/10 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed top-[20%] right-[-5%] w-[400px] h-[400px] bg-[#8DA9C4]/10 dark:bg-[#8DA9C4]/5 rounded-full blur-[130px] pointer-events-none z-0" />

      {/* Decorative Grid Overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#8da9c412_1px,transparent_1px),linear-gradient(to_bottom,#8da9c412_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none z-0" />

      {/* ============================================================ */}
      {/* 1. TOP NAVIGATION BAR                                        */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-50 border-b border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 bg-[#F7F9FC]/85 dark:bg-[#0B2545]/85 backdrop-blur-xl transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Brand Logo without any capsule badge */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] flex items-center justify-center text-white shadow-md shadow-[#1D4ED8]/30 transition-transform group-hover:scale-105">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold text-[#0B2545] dark:text-white text-lg tracking-tight">
              AppliBot
            </span>
          </Link>

          {/* Center Navigation Links (Clean: Features, How it works, FAQ) */}
          <nav className="hidden md:flex items-center gap-8 text-xs sm:text-sm font-medium text-[#50657B] dark:text-[#8DA9C4]">
            <a href="#features" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">How it works</a>
            <a href="#demo" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">Demo</a>
            <a href="#faq" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">FAQ</a>
          </nav>

          {/* Right Action Buttons: GitHub Redirect + Auth + Theme Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* GitHub Redirect Button */}
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Repository"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 bg-white/70 dark:bg-[#13315C]/80 hover:bg-[#EEF2F7] dark:hover:bg-[#1E3A5F] text-[#0B2545] dark:text-[#F7F9FC] text-xs font-medium transition-all"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>Github</span>
            </a>

            {/* Light / Dark Mode Toggle */}
            <ThemeToggle />

            {/* Auth CTA */}
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs sm:text-sm shadow-md shadow-[#1D4ED8]/25 transition-all duration-200 cursor-pointer"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="text-xs sm:text-sm font-medium text-[#50657B] dark:text-[#8DA9C4] hover:text-[#0B2545] dark:hover:text-white px-2 py-1 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs sm:text-sm shadow-md shadow-[#1D4ED8]/25 transition-all duration-200 cursor-pointer"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* 2. HERO SECTION (Designed strictly after Reference Image 1)  */}
      {/* ============================================================ */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Headline, Caption, CTA buttons */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">

            {/* Main Headline (without any capsule tag above it) */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0B2545] dark:text-white leading-[1.12] mb-5">
              <span className="text-[#1D4ED8] dark:text-[#60A5FA]">
                Smart job tracking
              </span>{' '}
              <br />
              for modern candidates
            </h1>

            {/* Subtitle / Caption */}
            <p className="max-w-xl text-[#50657B] dark:text-[#8DA9C4] text-base sm:text-lg leading-relaxed mb-8 font-normal">
              Organize your job search, match ATS resume keywords, and track applications across Greenhouse, Lever, and verified portals with zero spreadsheet clutter.
            </p>

            {/* Action Buttons (Get Started & GitHub Repository) */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-4 px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm shadow-lg shadow-[#1D4ED8]/25 hover:shadow-[#1D4ED8]/35 transition-all duration-200 cursor-pointer"
              >
                <span>Get Started</span>
              </Link>


            </div>

            {/* Simple Value Notes (Flat text, no capsule pills) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-8 text-xs text-[#50657B] dark:text-[#8DA9C4] font-medium">
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] stroke-[2.5]" />
                <span>Free forever tier</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] stroke-[2.5]" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] stroke-[2.5]" />
                <span>Setup in 2 minutes</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Automation Illustration (loopcv-animation.gif) */}
          <div className="lg:col-span-6 flex items-center justify-center relative">
            {/* Ambient Lighting Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#1D4ED8]/10 via-[#8DA9C4]/10 to-transparent rounded-3xl blur-2xl pointer-events-none" />

            <div className="relative w-full max-w-[540px] rounded-3xl p-3 sm:p-5 bg-white/85 dark:bg-[#13315C]/85 backdrop-blur-xl border border-[#8DA9C4]/35 dark:border-[#8DA9C4]/25 shadow-2xl transition-all duration-300">
              {/* Top Window Dots & Header */}
              <div className="flex items-center justify-between pb-3 mb-2.5 border-b border-[#8DA9C4]/25 dark:border-[#8DA9C4]/20 px-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>

              </div>

              {/* Image Container with Crisp Canvas */}
              <div className="rounded-2xl overflow-hidden bg-white flex items-center justify-center p-2 sm:p-4 shadow-inner">
                <img
                  src="/loopcv-animation.gif"
                  alt="Job Application Automation and Distribution"
                  className="w-full h-auto max-h-[440px] object-contain rounded-xl select-none"
                />
              </div>

              {/* Bottom Info Strip */}
              <div className="mt-3.5 pt-3 border-t border-[#8DA9C4]/25 dark:border-[#8DA9C4]/20 flex items-center justify-between px-2 text-xs text-[#50657B] dark:text-[#8DA9C4]">
                <div className="flex items-center gap-2">

                  <span className="font-semibold text-[#0B2545] dark:text-[#F7F9FC]">Multi-Platform Delivery</span>
                </div>
                <span className="text-[11px] text-[#50657B] dark:text-[#8DA9C4]">Naukri • Indeed • Company Portals  </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. 'HOW IT WORKS' SECTION (Strictly after Reference Image 2) */}
      {/* ============================================================ */}
      <section id="how-it-works" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">

        {/* Section Heading matching Reference Image 2 style */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2545] dark:text-white tracking-tight">
            How It <span className="text-[#1D4ED8] dark:text-[#60A5FA]">Works</span> Step-by-Step Guide
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#50657B] dark:text-[#8DA9C4]">
            A simple, organized approach to finding and tracking your next career opportunity.
          </p>
        </div>

        {/* 4 Cards in a Row (as shown in Reference Image 2) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Mail,
              title: 'Signup with Gmail/Password',
              description: 'Sign up quickly and securely using Gmail or email and password authentication.'
            },
            {
              icon: UploadCloud,
              title: 'First Upload Resume',
              description: 'Upload your current resume in PDF or Word format as the initial starting point.'
            },
            {
              icon: User,
              title: 'Profile Setup',
              description: 'Resume extraction and manual update to fine-tune your skills, experience, and target preferences.'
            },
            {
              icon: Search,
              title: 'Job Discovery',
              description: 'Discover verified listings based on profile data across top company portals in real time.'
            }
          ].map((step, idx) => {
            const Icon = step.icon
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-sm dark:shadow-md flex flex-col justify-between transition-all hover:border-[#1D4ED8]/50"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#EEF2F7] dark:bg-[#1E3A5F] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B2545] dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#50657B] dark:text-[#8DA9C4] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

      </section>

      {/* ============================================================ */}
      {/* 4. CORE FEATURES SECTION (Clean, no capsule tags)            */}
      {/* ============================================================ */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">

        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2545] dark:text-white tracking-tight">
            Features built for your job search
          </h2>
          <p className="mt-2 text-sm text-[#50657B] dark:text-[#8DA9C4]">
            Everything you need to discover, organize, and manage your job applications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Search,
              title: 'Multi-Platform Search',
              description: 'Filter verified listings across Greenhouse, Lever, Workable, Indeed, and company job portals in one unified view.'
            },
            {
              icon: Target,
              title: 'ATS Keyword Matcher',
              description: 'Analyze job specs against your uploaded resume to ensure your qualifications highlight matching high-impact keywords.'
            },
            {
              icon: FileText,
              title: 'Resume & Skills Parsing',
              description: 'Extract skills, certifications, and experience automatically from your PDF/Word resume into your personal profile.'
            },
            {
              icon: CheckCircle2,
              title: 'Application Status Tracking',
              description: 'Track and organize your submitted and saved roles across queued, reviewed, and applied stages in real time.'
            },
            {
              icon: ShieldCheck,
              title: 'Encrypted Data Storage',
              description: 'Your career credentials, personal contact information, and documents remain private with Supabase Row-Level Security.'
            },
            {
              icon: Briefcase,
              title: 'Direct Application Links',
              description: 'Quickly open official company application portals in one click without third-party redirect traps or clutter.'
            }
          ].map((feat, idx) => {
            const Icon = feat.icon
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-sm hover:border-[#1D4ED8]/50 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#EEF2F7] dark:bg-[#1E3A5F] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B2545] dark:text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#50657B] dark:text-[#8DA9C4] leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Supported Platforms Bar */}
        <div className="mt-12 text-center">
          <p className="text-xs font-semibold text-[#50657B] dark:text-[#8DA9C4] uppercase tracking-wider mb-4">
            Supported Application Portals
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {platforms.map((p, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 text-xs font-medium text-[#0B2545] dark:text-white shadow-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]" />
                <span className="font-semibold">{p.name}</span>
                <span className="text-[10px] text-[#50657B] dark:text-[#8DA9C4]">
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* ============================================================ */}
      {/* 5. INTERACTIVE DASHBOARD DEMO                                */}
      {/* ============================================================ */}
      <section id="demo" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">

        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-[#0B2545] dark:text-white tracking-tight">
            Explore the Application Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] mt-1.5">
            Preview the keyword matching and job discovery tools in your dashboard.
          </p>
        </div>

        {/* Demo Window */}
        <div className="rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-xl overflow-hidden">

          {/* Header Bar */}
          <div className="px-5 py-3.5 bg-[#EEF2F7] dark:bg-[#0E2749] border-b border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-400 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
              <span className="ml-3 text-xs text-[#50657B] dark:text-[#8DA9C4] font-mono hidden sm:inline-block">
                applibot://dashboard-preview
              </span>
            </div>

            {/* View Tag */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              <Target className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>ATS Match Radar</span>
            </div>
          </div>

          {/* Window Body */}
          <div className="p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#8DA9C4]/20 text-xs text-[#50657B] dark:text-[#8DA9C4]">
                <span>Matched listings based on profile skills</span>
                <span className="text-[#1D4ED8] dark:text-[#60A5FA] font-medium">Ranked by Keyword Match</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { company: 'Stripe', role: 'Staff React Engineer', score: 98, location: 'Remote', salary: '$180k - $210k', tags: ['React', 'TypeScript', 'Next.js'] },
                  { company: 'Linear', role: 'Full Stack Product Dev', score: 94, location: 'San Francisco / Remote', salary: '$160k - $190k', tags: ['TypeScript', 'Node.js', 'Tailwind'] },
                  { company: 'Supabase', role: 'Senior Platform Engineer', score: 91, location: 'Remote (Global)', salary: '$170k - $200k', tags: ['PostgreSQL', 'Auth', 'Go'] }
                ].map((job, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-xs text-[#0B2545] dark:text-white">{job.company}</span>
                        <span className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                          {job.score}% Match
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#0B2545] dark:text-white">{job.role}</h4>
                      <p className="text-xs text-[#50657B] dark:text-[#8DA9C4] mt-0.5">{job.location} • {job.salary}</p>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {job.tags.map((t, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-white dark:bg-[#13315C] text-[#50657B] dark:text-[#8DA9C4] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#8DA9C4]/20 flex items-center justify-between text-xs">
                      <span className="text-[#50657B] dark:text-[#8DA9C4]">Direct link</span>
                      <Link to="/dashboard/jobs" className="text-[#1D4ED8] dark:text-[#60A5FA] font-medium flex items-center gap-1">
                        View details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* ============================================================ */}
      {/* 6. FREQUENTLY ASKED QUESTIONS                                */}
      {/* ============================================================ */}
      <section id="faq" className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-[#0B2545] dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#50657B] dark:text-[#8DA9C4] mt-1.5">
            Answers to common questions about AppliBot.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 overflow-hidden transition-all shadow-sm"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-[#0B2545] dark:text-white hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#8DA9C4] shrink-0 transition-transform duration-200 ${openFaq === idx ? 'rotate-180 text-[#1D4ED8]' : ''
                    }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 pt-1 text-[#50657B] dark:text-[#CBD5E1] text-xs sm:text-sm leading-relaxed border-t border-[#8DA9C4]/20">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. BOTTOM CALL TO ACTION BANNER                              */}
      {/* ============================================================ */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-xl text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2545] dark:text-white tracking-tight leading-tight">
              Ready to streamline your job search?
            </h2>
            <p className="text-[#50657B] dark:text-[#8DA9C4] text-xs sm:text-sm mt-3">
              Join applicants who track and manage their applications with AppliBot today.
            </p>
            <div className="mt-7 flex items-center justify-center">
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs sm:text-sm shadow-md shadow-[#1D4ED8]/25 transition-all cursor-pointer"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. FOOTER (Designed strictly after Reference Image 3)        */}
      {/* ============================================================ */}
      <footer className="border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 bg-[#F7F9FC] dark:bg-[#081D37] py-12 relative z-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Main Footer Row: Brand Logo + 4 Link Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10">

            {/* Column 1: Brand & Description */}
            <div className="lg:col-span-1 flex flex-col items-start">
              <Link to="/" className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] flex items-center justify-center text-white shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-bold text-[#0B2545] dark:text-white text-base">
                  AppliBot
                </span>
              </Link>
              <p className="text-xs text-[#50657B] dark:text-[#8DA9C4] leading-relaxed">
                Modern job discovery, ATS keyword matching, and application tracking.
              </p>
            </div>

            {/* Column 2: Follow Us (GitHub & Email Redirect Links) */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545] dark:text-white mb-3">
                Follow Us
              </h4>
              <ul className="space-y-2 text-xs text-[#50657B] dark:text-[#8DA9C4]">
                <li>
                  <a
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>Github</span>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT_EMAIL}
                    className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </a>
                </li>
                <li>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://twitter.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <TwitterIcon className="w-3.5 h-3.5" />
                    <span>Twitter</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Platforms */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545] dark:text-white mb-3">
                Platforms
              </h4>
              <ul className="space-y-2 text-xs text-[#50657B] dark:text-[#8DA9C4]">
                <li>Naukri</li>
                <li>Indeed</li>
                <li>Greenhouse</li>
                <li>Glassdoor</li>
              </ul>
            </div>

            {/* Column 4: About */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545] dark:text-white mb-3">
                About
              </h4>
              <ul className="space-y-2 text-xs text-[#50657B] dark:text-[#8DA9C4]">
                <li>
                  <a href="#features" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <Link to="/signin" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 5: Community */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545] dark:text-white mb-3">
                Community
              </h4>
              <ul className="space-y-2 text-xs text-[#50657B] dark:text-[#8DA9C4]">
                <li>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors"
                  >
                    Repository
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom Copyright Line (matching Reference Image 3) */}
          <div className="pt-6 border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 text-center text-xs text-[#50657B] dark:text-[#8DA9C4]">
            © {new Date().getFullYear()} AppliBot. Built with React & Tailwind CSS.
          </div>

        </div>
      </footer>

    </div>
  )
}
