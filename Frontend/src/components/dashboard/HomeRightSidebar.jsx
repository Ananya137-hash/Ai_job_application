import { Link } from 'react-router-dom'
import {
  User,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react'
import JobPreferencesCard from './JobPreferencesCard'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'

export default function HomeRightSidebar({
  profile,
  user,
  onPreferencesUpdated,
}) {
  const completeness = calculateProfileCompleteness(profile)
  const score = completeness.score
  const statusTitle = completeness.statusTitle
  const recommendedSteps = completeness.recommendedSteps

  // SVG Circular progress math
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference

  return (
    <aside className="w-full space-y-6">
      {/* 1. Job Search Preferences Card */}
      <JobPreferencesCard
        user={user}
        profile={profile}
        onPreferencesUpdated={onPreferencesUpdated}
      />

      {/* 2. Profile Completeness Card */}
      <div className="bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-2xl p-5 sm:p-6 violet-card-shadow relative overflow-hidden">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#1F2937] dark:text-[#F8F7FF]">
              Profile Completeness
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/20 font-mono">
            {score}%
          </span>
        </div>

        {/* Circular Progress & Status Row */}
        <div className="flex items-center gap-4 mb-5">
          <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 68 68" aria-hidden="true">
              <circle
                cx="34"
                cy="34"
                r={radius}
                className="stroke-[#E9E5F5] dark:stroke-[#241F3D]"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="34"
                cy="34"
                r={radius}
                className="stroke-[#7C3AED] dark:stroke-[#8B5CF6] transition-all duration-1000 ease-out"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <span className="absolute text-sm font-bold text-[#1F2937] dark:text-[#F8F7FF] font-mono">
              {score}%
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-[#1F2937] dark:text-[#F8F7FF] mb-1">
              {statusTitle}
            </h4>
            <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] leading-relaxed">
              Higher completeness boosts job match accuracy and auto-fill success.
            </p>
          </div>
        </div>

        {/* Recommended Steps Section */}
        <div className="pt-3.5 border-t border-[#E9E5F5] dark:border-violet-400/15 mb-5">
          <h5 className="text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] mb-2.5">
            {recommendedSteps.length > 0 ? 'Recommended Steps' : 'Profile Status'}
          </h5>
          <div className="space-y-2">
            {recommendedSteps.length > 0 ? (
              recommendedSteps.map((step) => (
                <div
                  key={step.id}
                  className="flex items-center gap-2 text-xs text-[#1F2937] dark:text-[#F8F7FF]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] shrink-0" />
                  <span>{step.label}</span>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium py-0.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>All critical steps completed! Profile primed.</span>
              </div>
            )}
          </div>
        </div>

        <Link
          to="/dashboard/profile"
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF] dark:hover:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] border border-[#E9E5F5] dark:border-violet-400/20 text-xs sm:text-sm font-semibold transition-all shadow-2xs cursor-pointer"
        >
          <span>Edit Candidate Profile</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </aside>
  )
}
