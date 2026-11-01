import React from 'react'
import { Link } from 'react-router-dom'
import {
  RefreshCw,
  ArrowRight,
  Briefcase,
} from 'lucide-react'

export default function WelcomeBanner({
  userName,
  jobCount = 0,
  onSyncJobs,
  isSyncing = false,
}) {
  // Get current hour for greeting
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 p-6 sm:p-8 shadow-sm dark:shadow-lg mb-8 transition-colors duration-200">
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          {/* Heading without any capsule tags */}
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] dark:text-[#F7F9FC] tracking-tight">
            {getGreeting()},{' '}
            <span className="text-[#1D4ED8] dark:text-[#60A5FA]">
              {userName || 'Applicant'}
            </span>{' '}
            👋
          </h1>

          {/* Subtitle */}
          <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#8DA9C4] leading-relaxed">
            Review your top matching opportunities across verified platforms below or browse the full jobs directory.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {/* Sync Button */}
          <button
            onClick={onSyncJobs}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF2F7] hover:bg-[#E0EBF7] dark:bg-[#1E3A5F] dark:hover:bg-[#254A78] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 text-[#0B2545] dark:text-[#F7F9FC] text-xs sm:text-sm font-medium transition-all cursor-pointer disabled:opacity-50"
            title="Fetch latest jobs from supported platforms"
          >
            <RefreshCw className={`w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Jobs'}</span>
          </button>

          {/* Browse All Jobs Button */}
          <Link
            to="/dashboard/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-medium transition-all shadow-md shadow-[#1D4ED8]/20 cursor-pointer"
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
