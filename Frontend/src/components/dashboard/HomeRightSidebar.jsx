import React from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  ArrowUpRight,
  Clock,
  Sparkles,
  FileText,
  UserCheck,
  CheckCircle2,
} from 'lucide-react'
import JobPreferencesCard from './JobPreferencesCard'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'

export default function HomeRightSidebar({
  profile,
  user,
  appliedCount = 0,
  savedCount = 0,
  recentActivities = [],
  onPreferencesUpdated,
}) {
  // Dynamically compute candidate profile completeness using weighted criteria
  const completeness = calculateProfileCompleteness(profile)
  const score = completeness.score
  const statusTitle = completeness.statusTitle
  const recommendedSteps = completeness.recommendedSteps

  // SVG Circular progress math
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference

  // Default fallback activities if empty
  const defaultActivities = [
    {
      id: 'act-1',
      title: 'Discovered high-match jobs',
      desc: 'Synced fresh openings on Greenhouse & Glassdoor',
      time: 'Just now',
      icon: Sparkles,
      iconColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      id: 'act-2',
      title: 'Profile analyzed by AI',
      desc: 'Extracted key skills & job role preferences',
      time: '2h ago',
      icon: UserCheck,
      iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      id: 'act-3',
      title: 'Resume active in storage',
      desc: 'Primary resume configured for application matching',
      time: 'Today',
      icon: FileText,
      iconColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    },
  ]

  const displayActivities =
    recentActivities.length > 0 ? recentActivities : defaultActivities

  return (
    <aside className="w-full space-y-6">
      {/* 1. Job Search Preferences Card */}
      <JobPreferencesCard
        user={user}
        profile={profile}
        onPreferencesUpdated={onPreferencesUpdated}
      />

      {/* 2. Profile Completeness Card (Matches Reference Image) */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        {/* Top Header: Icon + "Profile Completeness" + Badge */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Profile Completeness
            </h3>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 font-mono">
            {score}%
          </span>
        </div>

        {/* Circular Progress & Status Row */}
        <div className="flex items-center gap-4 mb-5">
          {/* Circular SVG Ring */}
          <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 68 68">
              {/* Background circle */}
              <circle
                cx="34"
                cy="34"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="6"
                fill="transparent"
              />
              {/* Active animated progress stroke */}
              <circle
                cx="34"
                cy="34"
                r={radius}
                className="stroke-indigo-500 transition-all duration-1000 ease-out"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            {/* Center percentage label */}
            <span className="absolute text-sm font-bold text-slate-100 font-mono">
              {score}%
            </span>
          </div>

          {/* Status Title & Description */}
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-slate-100 mb-1">
              {statusTitle}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Higher completeness boosts job match accuracy and auto-fill success.
            </p>
          </div>
        </div>

        {/* Recommended Steps Section */}
        <div className="pt-3 border-t border-slate-800/60 mb-5">
          <h5 className="text-xs font-semibold text-slate-400 mb-2.5">
            {recommendedSteps.length > 0 ? 'Recommended Steps' : 'Profile Status'}
          </h5>
          <div className="space-y-2">
            {recommendedSteps.length > 0 ? (
              recommendedSteps.map((step) => (
                <div
                  key={step.id}
                  className="flex items-center gap-2 text-xs text-slate-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  <span>{step.label}</span>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium py-0.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>All critical steps completed! Profile primed.</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Button: Edit Candidate Profile ↗ */}
        <Link
          to="/dashboard/profile"
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 text-xs sm:text-sm font-medium transition-all shadow-sm cursor-pointer"
        >
          <span>Edit Candidate Profile</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
        </Link>
      </div>

      {/* 3. Recent Activity Timeline Feed */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Recent Activity
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Live feed</span>
        </div>

        {/* Activity Timeline List */}
        <div className="relative space-y-4 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-px before:bg-slate-800">
          {displayActivities.map((act) => {
            const Icon = act.icon || Sparkles
            return (
              <div key={act.id} className="relative flex items-start gap-3 pl-1">
                <div
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 z-10 ${
                    act.iconColor || 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-medium text-slate-200 truncate">
                      {act.title}
                    </h4>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {act.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight mt-0.5 line-clamp-2">
                    {act.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
