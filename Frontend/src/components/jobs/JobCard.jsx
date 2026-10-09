import React, { useState } from 'react'
import {
  Building2,
  MapPin,
  Briefcase,
  GraduationCap,
  Bookmark,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react'
import { getPlatformMeta } from '../../lib/platforms'
import { formatSalary } from '../../lib/formatSalary'

export default function JobCard({
  job,
  onSaveToggle,
  onApplyClick,
  isSaved,
  isApplied,
}) {
  const [logoError, setLogoError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const platformMeta = getPlatformMeta(job.platform || job.source_platform)
  const formattedSalary = formatSalary(job.salary)
  const matchScore = job.match_score || 85
  const isCurrentlySaved = isSaved !== undefined ? isSaved : Boolean(job.saved_status)
  const isCurrentlyApplied = isApplied !== undefined ? isApplied : (Boolean(job.applied_status) || job.applied_status === 'applied')

  // Parse tags if JSON string or array
  const tags = Array.isArray(job.tags)
    ? job.tags
    : typeof job.tags === 'string'
    ? (() => {
        try {
          const parsed = JSON.parse(job.tags)
          return Array.isArray(parsed) ? parsed : []
        } catch {
          return job.tags.split(',').map((t) => t.trim()).filter(Boolean)
        }
      })()
    : []

  // Alignment text based on match score
  const getAlignmentText = (score) => {
    if (score >= 90) return 'Strong Alignment'
    if (score >= 75) return 'Good Alignment'
    return 'Moderate Alignment'
  }

  // Color scheme for match score
  const getMatchColor = (score) => {
    if (score >= 90)
      return {
        text: 'text-emerald-400',
        bar: 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm shadow-emerald-500/50',
        badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
      }
    if (score >= 75)
      return {
        text: 'text-indigo-400',
        bar: 'bg-gradient-to-r from-indigo-500 to-purple-400 shadow-sm shadow-indigo-500/50',
        badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25',
      }
    return {
      text: 'text-amber-400',
      bar: 'bg-gradient-to-r from-amber-500 to-yellow-400 shadow-sm shadow-amber-500/50',
      badge: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    }
  }

  const matchStyle = getMatchColor(matchScore)
  const alignmentText = getAlignmentText(matchScore)

  const handleSaveClick = async (e) => {
    e.stopPropagation()
    setIsSaving(true)
    try {
      if (onSaveToggle) {
        await onSaveToggle(job, !isCurrentlySaved)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleApplyNow = (e) => {
    e.stopPropagation()
    // 1. Open job URL in new tab
    if (job.job_url) {
      window.open(job.job_url, '_blank', 'noopener,noreferrer')
    }
    // 2. Trigger confirmation dialog flow
    if (onApplyClick) {
      onApplyClick(job)
    }
  }

  return (
    <div className="group relative bg-slate-900/90 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700/80 rounded-3xl p-5 sm:p-6 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-indigo-950/20 flex flex-col justify-between">
      {/* Top ambient hover accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500/0 group-hover:via-indigo-500/40 to-transparent rounded-t-3xl transition-all duration-500" />

      <div>
        {/* Top Header Row: Company Logo + Title + Platform Badge & Alignment */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            {/* Company Logo / Fallback Avatar */}
            <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800/90 flex items-center justify-center shrink-0 overflow-hidden shadow-inner p-1">
              {job.company_logo && !logoError ? (
                <img
                  src={job.company_logo}
                  alt={job.company}
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 to-violet-600/30 rounded-xl flex items-center justify-center text-indigo-300 font-bold text-base">
                  {job.company?.charAt(0)?.toUpperCase() || 'C'}
                </div>
              )}
            </div>

            {/* Title & Company Row */}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-slate-100 group-hover:text-white transition-colors truncate">
                  {job.title}
                </h3>
                {isCurrentlyApplied && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Applied
                  </span>
                )}
              </div>

              {/* Company + Verified Check + Platform Pill */}
              <div className="flex items-center gap-2 mt-1 flex-wrap text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1">
                  {job.company}
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                </span>
                <span className="text-slate-600">•</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${platformMeta.badgeClass}`}
                >
                  <img
                    src={platformMeta.logo}
                    alt={platformMeta.name}
                    className="w-3 h-3 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none'
                    }}
                  />
                  <span>{platformMeta.name}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Header Match Badge, Alignment & Bookmark */}
          <div className="flex items-start gap-2.5 shrink-0">
            <div className="text-right">
              {/* Match Score Badge */}
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${matchStyle.badge}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{matchScore}% Match</span>
              </div>
              {/* Alignment Text */}
              <div className="text-[11px] text-slate-400 font-medium mt-1">
                {alignmentText}
              </div>
            </div>

            {/* Bookmark Save Button */}
            <button
              onClick={handleSaveClick}
              disabled={isSaving}
              aria-label={isCurrentlySaved ? 'Remove from saved' : 'Save job'}
              className={`p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                isCurrentlySaved
                  ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400 shadow-sm'
                  : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 transition-transform duration-200 ${
                  isCurrentlySaved ? 'fill-indigo-400 scale-105' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Full-Width Glowing Progress Bar directly below Title/Match */}
        <div className="mt-4 w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${matchStyle.bar}`}
            style={{ width: `${Math.min(matchScore, 100)}%` }}
          />
        </div>

        {/* Metadata Details Row: Location, Salary (in LPA in Rs), Job Type, Experience */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 text-xs">
          {/* Location */}
          <div className="flex items-center gap-1.5 text-slate-300 bg-slate-950/60 px-2.5 py-1.5 rounded-xl border border-slate-800/80">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={job.location}>
              {job.location || 'Bengaluru, India'}
            </span>
          </div>

          {/* Salary in LPA in Rupees */}
          <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/5 px-2.5 py-1.5 rounded-xl border border-emerald-500/20 font-semibold">
            <span className="font-bold text-emerald-400">₹</span>
            <span className="truncate" title={formattedSalary}>
              {formattedSalary}
            </span>
          </div>

          {/* Job Type */}
          <div className="flex items-center gap-1.5 text-slate-300 bg-slate-950/60 px-2.5 py-1.5 rounded-xl border border-slate-800/80">
            <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{job.job_type || 'Full-time'}</span>
          </div>

          {/* Experience Level */}
          <div className="flex items-center gap-1.5 text-slate-300 bg-slate-950/60 px-2.5 py-1.5 rounded-xl border border-slate-800/80">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={job.experience_level}>
              {job.experience_level || 'Fresher'}
            </span>
          </div>
        </div>

        {/* Short Description */}
        {job.description && (
          <p className="text-xs text-slate-400 line-clamp-2 mt-3.5 leading-relaxed">
            {job.description}
          </p>
        )}

        {/* Tags / Tech Stack Badges */}
        {tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap mt-3.5">
            {tags.slice(0, 5).map((tag, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-slate-950/80 text-slate-300 border border-slate-800"
              >
                {tag}
              </span>
            ))}
            {tags.length > 5 && (
              <span className="text-[10px] text-slate-400 px-1.5 py-0.5">
                +{tags.length - 5} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Footer: Apply Now button & Save Status */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
        <div className="text-[11px] text-slate-400 hidden sm:block">
          {job.fetched_at ? (
            <span>Verified opportunity • Fast response</span>
          ) : (
            <span>Verified opening</span>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {/* Secondary Save toggle for clear mobile action */}
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            className={`sm:hidden px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              isCurrentlySaved
                ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${isCurrentlySaved ? 'fill-current' : ''}`}
            />
            {isCurrentlySaved ? 'Saved' : 'Save'}
          </button>

          {/* Primary Apply Now Button */}
          <button
            onClick={handleApplyNow}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs sm:text-sm shadow-lg shadow-indigo-950/50 hover:shadow-indigo-900/40 transition-all duration-200 cursor-pointer group/btn"
          >
            <span>Apply Now</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
