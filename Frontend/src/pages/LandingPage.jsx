import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Bot,
  Target,
  RotateCcw,
  Star,
  FileText,
  Check,
  Cpu,
  Clock,
  Award,
  Layers,
  Search,
  ChevronDown
} from 'lucide-react'

export default function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // Interactive Demo State
  const [activeTab, setActiveTab] = useState('agent') // 'agent' | 'ats' | 'kanban'
  const [simRunning, setSimRunning] = useState(false)
  const [simProgress, setSimProgress] = useState(40)
  const [simStep, setSimStep] = useState(2) // 0 to 4
  const [appCountSlider, setAppCountSlider] = useState(30)
  const [openFaq, setOpenFaq] = useState(null)

  // Simulation steps
  const simSteps = [
    { label: 'Scouting verified job boards (Greenhouse / Lever)', time: '0.4s' },
    { label: 'Parsing job requirements & ATS keywords', time: '0.8s' },
    { label: 'Tailoring cover letter & candidate profile', time: '1.2s' },
    { label: 'Auto-filling screening questions & attachments', time: '1.8s' },
    { label: 'Submission verified! Tracked in Kanban pipeline', time: '2.3s' },
  ]

  // Auto-play simulation effect
  useEffect(() => {
    let timer
    if (simRunning) {
      timer = setInterval(() => {
        setSimProgress((prev) => Math.min(100, prev + 5))
      }, 150)
    }
    return () => clearInterval(timer)
  }, [simRunning])

  useEffect(() => {
    const calculatedStep = Math.min(4, Math.floor((simProgress / 100) * 5))
    setSimStep(calculatedStep)
    if (simProgress >= 100) {
      setSimRunning(false)
    }
  }, [simProgress])

  const restartSimulation = () => {
    setSimProgress(10)
    setSimStep(0)
    setSimRunning(true)
  }

  const platforms = [
    { name: 'Greenhouse', status: 'Full Auto-Fill', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { name: 'Lever', status: 'Verified Agent', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
    { name: 'Workable', status: 'Full Auto-Fill', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    { name: 'Wellfound', status: 'Startup Radar', color: 'text-violet-400 bg-violet-500/10 border-violet-500/20' },
    { name: 'Ashby', status: 'Verified Agent', color: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/20' },
    { name: 'LinkedIn Easy Apply', status: 'Supported', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' }
  ]

  const faqs = [
    {
      q: 'How does the AI Agent apply on Greenhouse, Lever, and Workable?',
      a: 'Our browser-agent engine parses job listings, reads your synced profile and resume, and autonomously navigates each application form. It answers screening questions, formats your experience to match ATS keywords, and submits with your verified contact information.'
    },
    {
      q: 'Will recruiters know I used an AI agent?',
      a: 'No. The agent submits through standard candidate application portals with natural response formatting, customized cover letters, and authentic answers drawn directly from your career history and skills.'
    },
    {
      q: 'How many applications can I submit for free?',
      a: 'Every user gets 5 free AI-powered applications every single day forever with full ATS match scoring and Kanban tracking. You can upgrade to Pro anytime for unlimited daily applications.'
    },
    {
      q: 'Can I review or edit applications before the agent applies?',
      a: 'Yes! You can choose between "Autonomous Autopilot" mode or "Review & Confirm" mode, allowing you to preview answers and tailored cover letters before final submission.'
    },
    {
      q: 'Is my personal data and resume secure?',
      a: 'Yes. All candidate profiles, resumes, and credentials are encrypted and stored in your dedicated Supabase database with strict Row-Level Security (RLS).'
    }
  ]

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col relative selection:bg-indigo-500/30 selection:text-indigo-200 font-sans overflow-x-hidden">
      
      {/* Background Ambient Lighting (Uniform with AppLayout and SignIn) */}
      <div className="fixed top-[-5%] left-1/4 w-[600px] h-[300px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed top-[20%] right-[-5%] w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] left-[-5%] w-[500px] h-[400px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Decorative Grid Overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#1e293b0f_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none z-0" />

      {/* ============================================================ */}
      {/* 1. TOP NAVIGATION BAR */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 transition-transform group-hover:scale-105">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight">JobHunter AI</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                Portal
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs sm:text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#demo" className="hover:text-white transition-colors">How it works</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3 sm:gap-4">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 transition-all duration-200 cursor-pointer"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white px-2 py-1 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 transition-all duration-200 cursor-pointer"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* 2. HERO SECTION */}
      {/* ============================================================ */}
      <section className="relative z-10 pt-16 sm:pt-20 pb-14 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto flex flex-col items-center">
        
        {/* Top Feature Pill */}
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-6 backdrop-blur-md shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>AI-powered job applications</span>
          <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-[10px] uppercase tracking-wider">
            NEW
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight mb-5">
          Land your next role with an{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400">
            AI agent
          </span>{' '}
          that applies for you
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl text-slate-400 text-sm sm:text-base sm:leading-relaxed mb-8 font-normal">
          Discover jobs, auto-fill applications from your profile, and track every submission — while our browser agent handles Greenhouse, Lever, Workable, and Wellfound for you.
        </p>

        {/* Hero CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto mb-8">
          <Link
            to={user ? "/dashboard" : "/signup"}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 transition-all duration-200 cursor-pointer"
          >
            <span>Start applying free</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </Link>
          
          <a
            href="#demo"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 text-slate-200 font-medium text-sm transition-all duration-200 cursor-pointer shadow-sm"
          >
            See how it works
          </a>
        </div>

        {/* Three Guarantees / Badges */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>5 free AI applies daily</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Setup in under 2 minutes</span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. INTERACTIVE LIVE PORTAL DEMO */}
      {/* ============================================================ */}
      <section id="demo" className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
        
        {/* Section Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Bot className="w-3.5 h-3.5" />
            Interactive Agent Demonstration
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            See the AI Agent in Action
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-lg mx-auto">
            Experience how our intelligent workflow scans, tailors, and automatically submits applications.
          </p>
        </div>

        {/* Demo Window Container */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 shadow-2xl backdrop-blur-xl overflow-hidden">
          
          {/* Window Chrome Bar */}
          <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="ml-3 text-xs text-slate-500 font-mono hidden sm:inline-block">
                jobhunter-agent://browser-session/active
              </span>
            </div>

            {/* Feature Tabs Selector */}
            <div
              role="tablist"
              aria-label="Interactive Demo Switcher"
              className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/60 border border-slate-800 text-xs"
            >
              <button
                role="tab"
                id="tab-agent"
                aria-selected={activeTab === 'agent'}
                aria-controls="panel-agent"
                onClick={() => setActiveTab('agent')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'agent'
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Auto-Apply Agent</span>
              </button>
              <button
                role="tab"
                id="tab-ats"
                aria-selected={activeTab === 'ats'}
                aria-controls="panel-ats"
                onClick={() => setActiveTab('ats')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'ats'
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>ATS Match Radar</span>
              </button>
              <button
                role="tab"
                id="tab-kanban"
                aria-selected={activeTab === 'kanban'}
                aria-controls="panel-kanban"
                onClick={() => setActiveTab('kanban')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'kanban'
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Live Kanban</span>
              </button>
            </div>
          </div>

          {/* Window Body */}
          <div className="p-6 sm:p-8">
            
            {/* TAB 1: AUTO-APPLY AGENT SIMULATION */}
            {activeTab === 'agent' && (
              <div
                id="panel-agent"
                role="tabpanel"
                aria-labelledby="tab-agent"
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                
                {/* Left side: Simulated Live Browser Form */}
                <div className="lg:col-span-7 bg-slate-950/80 rounded-2xl border border-slate-800/90 p-5 sm:p-6 shadow-inner relative">
                  
                  {/* Target Job Header */}
                  <div className="flex items-start justify-between pb-4 border-b border-slate-800/80 mb-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          Active Target Application
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white mt-1">Senior Full Stack Engineer</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="text-slate-300 font-medium">Stripe</span> • <span>Remote</span> • <span className="text-emerald-400 font-medium">$165,000 - $195,000</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Greenhouse ATS
                    </span>
                  </div>

                  {/* Form fields filled by agent */}
                  <div className="space-y-3.5 text-xs">
                    <div>
                      <label className="text-slate-400 mb-1 flex items-center justify-between">
                        <span>Candidate Full Name</span>
                        <span className="text-emerald-400 flex items-center gap-1 font-mono text-[10px]">
                          <Check className="w-3 h-3" /> Auto-synced
                        </span>
                      </label>
                      <input
                        readOnly
                        value="Alex Morgan (alex.morgan.dev@gmail.com)"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-400 mb-1 block">Years of Experience</label>
                        <input
                          readOnly
                          value="6+ Years (React, Node.js, TS)"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 mb-1 block">Work Authorization</label>
                        <input
                          readOnly
                          value="Authorized (No sponsorship req.)"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 mb-1 flex items-center justify-between">
                        <span>AI Generated Tailored Answer</span>
                        <span className="text-indigo-400 text-[10px] font-semibold">Gemini 3.8 Flash Synthesized</span>
                      </label>
                      <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 text-xs leading-relaxed">
                        "At Stripe, high-reliability payment primitives are critical. In my past role I led our billing migration to Node.js microservices handling 40M+ monthly transactions while preserving 99.99% uptime..."
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-400">
                        <FileText className="w-4 h-4 text-indigo-400" />
                        <span>Resume: Alex_Morgan_Staff_FullStack.pdf</span>
                      </div>
                      <span className="text-emerald-400 text-[11px] font-semibold">Attached ✓</span>
                    </div>
                  </div>
                </div>

                {/* Right side: Live Agent Status & Run Controls */}
                <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Agent Workflow</span>
                        <h4 className="text-lg font-bold text-white">Autonomous Submitter</h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {simProgress}% Complete
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-5">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 transition-all duration-300"
                        style={{ width: `${simProgress}%` }}
                      />
                    </div>

                    {/* Step-by-step logs */}
                    <div className="space-y-2.5 font-mono text-xs">
                      {simSteps.map((s, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-3 p-2.5 rounded-xl border transition-all ${
                            idx <= simStep
                              ? 'bg-slate-900/90 border-slate-700/80 text-slate-200'
                              : 'bg-slate-950/40 border-slate-900 text-slate-600'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold ${
                            idx <= simStep ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {idx < simStep ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="font-sans text-xs">{s.label}</span>
                            <span className="text-[10px] text-slate-500 ml-2">{s.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Controls */}
                  <div className="pt-4 border-t border-slate-800 flex items-center gap-3">
                    <button
                      onClick={restartSimulation}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Re-run Simulation</span>
                    </button>
                    <Link
                      to={user ? "/dashboard" : "/signup"}
                      className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span>Try for real</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: ATS MATCH RADAR DEMO */}
            {activeTab === 'ats' && (
              <div
                id="panel-ats"
                role="tabpanel"
                aria-labelledby="tab-ats"
                className="space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs text-slate-400">
                  <span>Matched 42 jobs based on your synced profile</span>
                  <span className="text-indigo-400 font-medium">Auto-Ranked by ATS Algorithm</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { company: 'Stripe', role: 'Staff React Engineer', score: 98, location: 'Remote', salary: '$180k - $210k', tags: ['React', 'TypeScript', 'Next.js', 'GraphQL'] },
                    { company: 'Linear', role: 'Full Stack Product Dev', score: 94, location: 'San Francisco / Remote', salary: '$160k - $190k', tags: ['TypeScript', 'Node.js', 'Tailwind', 'Vite'] },
                    { company: 'Supabase', role: 'Senior Platform Engineer', score: 91, location: 'Remote (Global)', salary: '$170k - $200k', tags: ['PostgreSQL', 'Auth', 'Go', 'Supabase'] }
                  ].map((job, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-800 text-indigo-400 flex items-center justify-center font-bold text-xs">
                            {job.company.charAt(0)}
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {job.score}% ATS Match
                          </span>
                        </div>
                        <h4 className="font-bold text-white text-sm">{job.role}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{job.company} • {job.location}</p>
                        <p className="text-xs text-slate-300 font-medium mt-2">{job.salary}</p>

                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {job.tags.map((t, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">1-Click Auto-Apply</span>
                        <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1 cursor-pointer">
                          Ready <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: VISUAL KANBAN DEMO */}
            {activeTab === 'kanban' && (
              <div
                id="panel-kanban"
                role="tabpanel"
                aria-labelledby="tab-kanban"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {[
                  {
                    title: 'Wishlist / Saved',
                    count: 4,
                    color: 'text-slate-300 bg-slate-800 border-slate-700',
                    items: [
                      { role: 'Frontend Architect', co: 'Figma', salary: '$190k' },
                      { role: 'Design Engineer', co: 'Vercel', salary: '$175k' }
                    ]
                  },
                  {
                    title: 'Agent Applied',
                    count: 14,
                    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
                    items: [
                      { role: 'Senior React Dev', co: 'Shopify', salary: '$165k', date: 'Today, 9:20 AM' },
                      { role: 'Full Stack Engineer', co: 'Datadog', salary: '$170k', date: 'Yesterday' }
                    ]
                  },
                  {
                    title: 'Recruiter Interview',
                    count: 3,
                    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    items: [
                      { role: 'Staff Software Eng', co: 'Notion', salary: '$210k', date: 'Tomorrow, 2:00 PM' },
                      { role: 'Platform Engineer', co: 'Stripe', salary: '$195k', date: 'Thursday' }
                    ]
                  },
                  {
                    title: 'Offers & Final',
                    count: 1,
                    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
                    items: [
                      { role: 'Lead Frontend Eng', co: 'Linear', salary: '$185k + Equity', date: 'Offer Letter Recvd' }
                    ]
                  }
                ].map((col, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800/80">
                      <span className="text-xs font-semibold text-slate-300">{col.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${col.color}`}>
                        {col.count}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {col.items.map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800/90 text-xs shadow-sm">
                          <h5 className="font-semibold text-slate-200">{item.role}</h5>
                          <p className="text-[11px] text-slate-400 mt-0.5">{item.co} • {item.salary}</p>
                          {item.date && (
                            <div className="mt-2 text-[10px] text-indigo-400 font-mono">
                              {item.date}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Platform Integration Pills */}
        <div className="mt-10 text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            Supported Application Portals & ATS Platforms
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {platforms.map((p, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md text-xs font-medium text-slate-300 shadow-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span className="font-semibold text-white">{p.name}</span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono ${p.color}`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* ============================================================ */}
      {/* 4. CORE FEATURES GRID */}
      {/* ============================================================ */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60">
        
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Zap className="w-3.5 h-3.5" />
            Engineered For High Conversion
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Everything you need to automate your career search
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-xl mx-auto">
            Stop filling out the same 40-question forms by hand. Let autonomous intelligence handle the application workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Bot,
              color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
              title: 'Autonomous Browser Agent',
              description: 'Our intelligent agent handles multi-step forms across Greenhouse, Lever, and Workable with zero human drop-off.'
            },
            {
              icon: Target,
              color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
              title: 'Real-time ATS Keyword Matcher',
              description: 'Scans recruiter job specs and ensures your application contains the exact high-impact keywords required to pass filters.'
            },
            {
              icon: Layers,
              color: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
              title: 'Unified Kanban Pipeline',
              description: 'Every submitted role is cataloged automatically. Track status from Saved to Interview and Final Offer with zero spreadsheets.'
            },
            {
              icon: Cpu,
              color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
              title: 'Tailored Q&A Synthesis',
              description: 'Deep reasoning models craft specific, authentic answers to custom company screening prompts in your genuine personal voice.'
            },
            {
              icon: ShieldCheck,
              color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
              title: 'Enterprise Data Vault',
              description: 'Your contact information, resume, and credentials remain private with Supabase Row-Level Security encryption.'
            },
            {
              icon: Clock,
              color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
              title: 'Early Bird Queue Priority',
              description: 'Applies within the first 60 minutes of a job posting going live so your application sits at the top of the hiring manager’s stack.'
            }
          ].map((feat, idx) => {
            const Icon = feat.icon
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl hover:border-slate-700 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-5 border ${feat.color} transition-transform group-hover:scale-105`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">{feat.description}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-800/60 flex items-center text-xs font-semibold text-slate-300 group-hover:text-indigo-400 transition-colors">
                  <span>Learn how it works</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            )
          })}
        </div>

      </section>

      {/* ============================================================ */}
      {/* 5. ROI TIME-SAVINGS CALCULATOR */}
      {/* ============================================================ */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl backdrop-blur-xl">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Time Freedom Calculator</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                How much time will you get back?
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm mt-1.5">
                Manual applications take an average of 25 minutes each. See what you gain when our agent handles submissions.
              </p>

              <div className="mt-6">
                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-2.5">
                  <span className="text-slate-300">Target applications per week:</span>
                  <span className="text-indigo-400 font-mono font-bold">{appCountSlider} applications</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={appCountSlider}
                  onChange={(e) => setAppCountSlider(Number(e.target.value))}
                  className="w-full h-2 rounded-lg bg-slate-800 accent-indigo-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
                  <span>10 / wk</span>
                  <span>50 / wk</span>
                  <span>100 / wk</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-950/80 rounded-2xl border border-slate-800/90 p-5 sm:p-6 flex flex-col justify-center space-y-4">
              <div>
                <span className="text-xs text-slate-400">Hours Saved Each Month</span>
                <div className="text-3xl sm:text-4xl font-black text-white font-mono mt-1">
                  {Math.round((appCountSlider * 25 * 4) / 60)}{' '}
                  <span className="text-base font-normal text-indigo-400">hours</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <span className="text-xs text-slate-400">Estimated Recruiter Screenings</span>
                <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono mt-1">
                  {Math.max(2, Math.round(appCountSlider * 0.12 * 4))} - {Math.max(4, Math.round(appCountSlider * 0.22 * 4))} Calls
                </div>
              </div>

              <Link
                to={user ? "/dashboard" : "/signup"}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-center text-xs sm:text-sm shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Claim Your 5 Free Daily Applies
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. TESTIMONIALS & SOCIAL PROOF */}
      {/* ============================================================ */}
      <section id="testimonials" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60">
        
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Star className="w-3.5 h-3.5 fill-emerald-400" />
            Proven Candidate Outcomes
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Loved by engineers, designers, and managers
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">
            Real feedback from job seekers who spent less time filling out forms and more time interviewing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              name: 'Sarah Chen',
              role: 'Staff Product Designer',
              company: 'Hired at Fintech Scaleup',
              quote: 'The Lever and Greenhouse auto-fill is wizardry. It submitted 60 tailored applications in 4 days. Got 5 interview invitations the following week.',
              rating: 5
            },
            {
              name: 'Marcus Brody',
              role: 'Senior Full Stack Engineer',
              company: 'Signed $195k Remote Offer',
              quote: 'ATS keyword matching is spot-on. It caught 4 crucial requirements my resume was missing. The Kanban board kept all my communications seamless.',
              rating: 5
            },
            {
              name: 'Elena Rostova',
              role: 'Engineering Manager',
              company: 'Hired at AI Infrastructure Co',
              quote: 'Applying while having a demanding full-time job felt impossible before this. The morning auto-apply queue ensured my resume was at the top of recruiter inboxes.',
              rating: 5
            }
          ].map((t, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-800/80">
                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 text-xs">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">{t.name}</h4>
                  <p className="text-[11px] text-slate-400">{t.role} • <span className="text-emerald-400">{t.company}</span></p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* ============================================================ */}
      {/* 7. TRANSPARENT PRICING */}
      {/* ============================================================ */}
      <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60">
        
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            Simple Transparent Pricing
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Start Free. Upgrade Only When Ready.
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">
            No sneaky credit card authorizations. Use our free tier forever or power up with unlimited applies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          
          {/* Free Tier */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold mb-4">
                Starter Tier
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">Free Forever</h3>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">Perfect for casual scouts and verifying the platform.</p>
              
              <div className="my-5">
                <span className="text-4xl font-extrabold text-white">$0</span>
                <span className="text-slate-400 text-xs sm:text-sm ml-2">/ month</span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-300 border-t border-slate-800/80 pt-5">
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>5 Free AI Applications Daily</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Full Greenhouse & Lever Auto-Fill</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>ATS Match Scoring Radar</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Unified Kanban Tracking Pipeline</span>
                </div>
              </div>
            </div>

            <Link
              to="/signup"
              className="mt-7 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs sm:text-sm text-center transition-all cursor-pointer"
            >
              Get Started Free
            </Link>
          </div>

          {/* Pro Tier */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-slate-900/90 to-indigo-950/40 border-2 border-indigo-500/70 shadow-2xl shadow-indigo-600/15 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 px-3.5 py-1 bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-bl-xl">
              Most Popular
            </div>

            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-4">
                Unlimited Velocity
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">Pro Job Hunter</h3>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">For active candidates aiming to land offers within 30 days.</p>
              
              <div className="my-5">
                <span className="text-4xl font-extrabold text-white">$19</span>
                <span className="text-slate-400 text-xs sm:text-sm ml-2">/ month</span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-200 border-t border-slate-800/80 pt-5">
                <div className="flex items-center gap-2.5 font-medium text-white">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 stroke-[3]" />
                  <span>Unlimited AI Applications Daily</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 stroke-[3]" />
                  <span>Priority Morning Queue Dispatch (First 60 mins)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 stroke-[3]" />
                  <span>Custom Persona Tuning (Authentic Voice)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 stroke-[3]" />
                  <span>Automated Recruiter Follow-up Sequences</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 stroke-[3]" />
                  <span>AI Mock Interview Prep & Salary Negotiator</span>
                </div>
              </div>
            </div>

            <Link
              to="/signup"
              className="mt-7 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs sm:text-sm text-center shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              Start 7-Day Free Trial
            </Link>
          </div>

        </div>

      </section>

      {/* ============================================================ */}
      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      {/* ============================================================ */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1.5">
            Everything you need to know about autonomous job hunting.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl overflow-hidden transition-all"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-white hover:text-indigo-300 transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    openFaq === idx ? 'rotate-180 text-indigo-400' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 pt-1 text-slate-400 text-xs sm:text-sm leading-relaxed border-t border-slate-800/60">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 9. BOTTOM CALL TO ACTION BANNER */}
      {/* ============================================================ */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-2xl shadow-2xl relative overflow-hidden text-center">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Ready to let your AI agent land your next role?
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-3">
              Join thousands of job hunters who automated their application workflow today.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/signup"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Start Applying Free Now
              </Link>
              <Link
                to="/signin"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs sm:text-sm transition-all cursor-pointer"
              >
                Sign In to Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 10. FOOTER */}
      {/* ============================================================ */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-white text-xs sm:text-sm">JobHunter AI</span>
            <span className="text-slate-700">|</span>
            <span>© {new Date().getFullYear()} JobHunter AI. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-slate-300 transition-colors">Features</a>
            <a href="#demo" className="hover:text-slate-300 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-slate-300 transition-colors">Pricing</a>
            <Link to="/signin" className="hover:text-slate-300 transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>

    </div>
  )
}
