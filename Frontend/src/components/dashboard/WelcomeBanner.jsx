import React from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Zap,
  Briefcase,
} from 'lucide-react'

export default function WelcomeBanner({
  userName,
  jobCount = 0,
  onSyncJobs,
  isSyncing = false,
  lastFetchedAt,
}) {
  // Format last synced time
  const formatSyncTime = (timestamp) => {
    if (!timestamp) return 'Just now'
    try {
      const date = new Date(timestamp)
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return 'Recently'
    }
  }

  // Get current hour for greeting
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800/80 p-6 sm:p-8 shadow-xl mb-8">
      {/* Glow backgrounds */}
      <div className="absolute top-0 right-1/4 w-96 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-40 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Automated Discovery Engine</span>
            <span className="w-1 h-1 rounded-full bg-indigo-400" />
            <span className="text-slate-300">6 Verified Platforms</span>
          </div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {getGreeting()},{' '}
            <span className="bg-gradient-to-r from-indigo-200 via-white to-indigo-300 bg-clip-text text-transparent">
              {userName || 'Applicant'}
            </span>{' '}
            👋
          </h1>

          {/* Subtitle */}
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            Your AI agent actively analyzes matching opportunities across{' '}
            <strong className="text-slate-100 font-semibold">Greenhouse, Lever, Workable, Wellfound, Naukri,</strong> and{' '}
            <strong className="text-slate-100 font-semibold">Indeed</strong>. 
            Review your top matches below or browse the full directory.
          </p>

          {/* Caching Status Bar */}
          <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Synced with Supabase (6h auto-refresh)
            </span>
            {lastFetchedAt && (
              <>
                <span>•</span>
                <span>Last updated at {formatSyncTime(lastFetchedAt)}</span>
              </>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {/* Sync Button */}
          <button
            onClick={onSyncJobs}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs sm:text-sm font-medium transition-all shadow-sm cursor-pointer disabled:opacity-50"
            title="Fetch latest jobs from supported platforms"
          >
            <RefreshCw className={`w-4 h-4 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Jobs'}</span>
          </button>

          {/* Browse All Jobs Button */}
          <Link
            to="/dashboard/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-medium transition-all shadow-lg shadow-indigo-950/40 cursor-pointer"
          >
            <Briefcase className="w-4 h-4" />
            <span>Browse All Jobs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
