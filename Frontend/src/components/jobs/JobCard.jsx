import { useState } from 'react'
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Bookmark,
  ExternalLink,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { getPlatformMeta } from '../../lib/platforms'
import { formatSalary } from '../../lib/formatSalary'

export default function JobCard({
  job,
  onSaveToggle,
  onApplyClick,
  isSaved,
  isApplied,
  applicationStatus,
  applyMethod,
}) {
  const [logoError, setLogoError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const platformMeta = getPlatformMeta(job.platform || job.source_platform)
  const formattedSalary = formatSalary(job.salary)
  const matchScore = job.match_score || 85
  const isCurrentlySaved = isSaved !== undefined ? isSaved : Boolean(job.saved_status)
  const isCurrentlyApplied =
    isApplied !== undefined ? isApplied : Boolean(job.applied_status) || job.applied_status === 'applied'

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

  const getAlignmentText = (score) => {
    if (score >= 90) return 'Strong Alignment'
    if (score >= 75) return 'Good Alignment'
    return 'Moderate Alignment'
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      in_queue: {
        label: 'In Queue',
        className: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
      },
      scanning: {
        label: 'Scanning',
        className: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
      },
      missing_info: {
        label: 'Missing Info',
        className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      },
      filling: {
        label: 'Filling',
        className: 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border-[#7C3AED]/25',
      },
      applied: {
        label: 'Applied',
        className: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      },
      needs_review: {
        label: 'Needs Review',
        className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      },
      failed: {
        label: 'Failed',
        className: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
      },
    }
    return (
      statusMap[status] || {
        label: status,
        className: 'bg-[#F8F7FF] dark:bg-[#241F3D] text-[#6B7280] dark:text-[#A19EB8] border-[#E9E5F5] dark:border-violet-400/20',
      }
    )
  }

  const getMatchColor = (score) => {
    if (score >= 90) {
      return {
        bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
        badge: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      }
    }
    if (score >= 75) {
      return {
        bar: 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7]',
        badge: 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/18 text-[#7C3AED] dark:text-[#C4B5FD] border-[#7C3AED]/25',
      }
    }
    return {
      bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
      badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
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
    if (onApplyClick) {
      onApplyClick(job)
    }
  }

  return (
    <div className="group relative bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-2xl p-5 sm:p-6 transition-all duration-300 violet-card-shadow hover:border-[#7C3AED]/45 dark:hover:border-[#8B5CF6]/45 flex flex-col justify-between">
      {/* Top ambient hover accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#7C3AED]/0 group-hover:via-[#7C3AED]/60 to-transparent rounded-t-2xl transition-all duration-500" />

      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            {/* Company Logo / Fallback Avatar */}
            <div className="w-12 h-12 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center shrink-0 overflow-hidden p-1">
              {job.company_logo && !logoError ? (
                <img
                  src={job.company_logo}
                  alt={job.company}
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <div className="w-full h-full bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] rounded-xl flex items-center justify-center font-bold text-base">
                  {job.company?.charAt(0)?.toUpperCase() || 'C'}
                </div>
              )}
            </div>

            {/* Title & Company Row */}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-[#1F2937] dark:text-[#F8F7FF] group-hover:text-[#7C3AED] dark:group-hover:text-[#C4B5FD] transition-colors truncate">
                  {job.title}
                </h3>
                {applicationStatus ? (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                      getStatusBadge(applicationStatus).className
                    }`}
                  >
                    {applicationStatus === 'applied' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    )}
                    {getStatusBadge(applicationStatus).label}
                    {applyMethod && (
                      <span className="text-[9px] opacity-75 ml-0.5">
                        ({applyMethod === 'auto' ? 'AI' : 'Manual'})
                      </span>
                    )}
                  </span>
                ) : (
                  isCurrentlyApplied && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      Applied
                    </span>
                  )
                )}
              </div>

              {/* Company + Verified Check + Platform Pill */}
              <div className="flex items-center gap-2 mt-1 flex-wrap text-xs">
                <span className="text-[#1F2937] dark:text-[#F8F7FF] font-semibold flex items-center gap-1">
                  {job.company}
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                </span>
                <span className="text-[#9CA3AF] dark:text-[#6B6785]">•</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#E9E5F5] dark:border-violet-400/20 bg-[#F8F7FF] dark:bg-[#131122] text-[11px] font-semibold text-[#1F2937] dark:text-[#F8F7FF]">
                  <img
                    src={platformMeta.logo}
                    alt=""
                    className="w-3 h-3 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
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
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${matchStyle.badge}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{matchScore}% Match</span>
              </div>
              <div className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] font-medium mt-1">
                {alignmentText}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveClick}
              disabled={isSaving}
              aria-label={isCurrentlySaved ? 'Remove from saved' : 'Save job'}
              className={`p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                isCurrentlySaved
                  ? 'bg-[#7C3AED]/10 dark:bg-[#8B5CF6]/20 border-[#7C3AED]/30 text-[#7C3AED] dark:text-[#C4B5FD] shadow-2xs'
                  : 'bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF]/70 dark:hover:bg-[#241F3D] border-[#E9E5F5] dark:border-violet-400/20 text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 transition-transform duration-200 ${
                  isCurrentlySaved ? 'fill-[#7C3AED] dark:fill-[#C4B5FD] scale-105' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Full-Width Progress Bar */}
        <div className="mt-4 w-full bg-[#F3F0FF] dark:bg-[#241F3D] h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${matchStyle.bar}`}
            style={{ width: `${Math.min(matchScore, 100)}%` }}
          />
        </div>

        {/* Metadata Details Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 text-xs">
          <div className="flex items-center gap-1.5 text-[#1F2937] dark:text-[#F8F7FF] bg-[#F8F7FF] dark:bg-[#131122] px-2.5 py-1.5 rounded-xl border border-[#E9E5F5] dark:border-violet-400/15">
            <MapPin className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
            <span className="truncate" title={job.location}>
              {job.location || 'Bengaluru, India'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 bg-emerald-500/8 px-2.5 py-1.5 rounded-xl border border-emerald-500/20 font-semibold">
            <span className="truncate" title={formattedSalary}>
              {formattedSalary}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#1F2937] dark:text-[#F8F7FF] bg-[#F8F7FF] dark:bg-[#131122] px-2.5 py-1.5 rounded-xl border border-[#E9E5F5] dark:border-violet-400/15">
            <Briefcase className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
            <span className="truncate">{job.job_type || 'Full-time'}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[#1F2937] dark:text-[#F8F7FF] bg-[#F8F7FF] dark:bg-[#131122] px-2.5 py-1.5 rounded-xl border border-[#E9E5F5] dark:border-violet-400/15">
            <GraduationCap className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
            <span className="truncate" title={job.experience_level}>
              {job.experience_level || 'Fresher'}
            </span>
          </div>
        </div>

        {/* Short Description */}
        {job.description && (
          <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] line-clamp-2 mt-3.5 leading-relaxed">
            {job.description}
          </p>
        )}

        {/* Tags / Tech Stack Badges */}
        {tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap mt-3.5">
            {tags.slice(0, 5).map((tag, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-[#F3F0FF] dark:bg-[#241F3D] text-[#6D28D9] dark:text-[#C4B5FD] border border-[#E9E5F5] dark:border-violet-400/20"
              >
                {tag}
              </span>
            ))}
            {tags.length > 5 && (
              <span className="text-[10px] text-[#6B7280] dark:text-[#A19EB8] px-1.5 py-0.5 font-medium">
                +{tags.length - 5} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-4 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center justify-between gap-3">
        <div className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] hidden sm:block">
          {job.fetched_at ? (
            <span>Verified opportunity • Fast response</span>
          ) : (
            <span>Verified opening</span>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={handleSaveClick}
            disabled={isSaving}
            className={`sm:hidden px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
              isCurrentlySaved
                ? 'bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#C4B5FD] border-[#7C3AED]/30'
                : 'bg-[#F8F7FF] dark:bg-[#131122] text-[#1F2937] dark:text-[#F8F7FF] border-[#E9E5F5] dark:border-violet-400/20'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isCurrentlySaved ? 'fill-current' : ''}`} />
            {isCurrentlySaved ? 'Saved' : 'Save'}
          </button>

          <button
            type="button"
            onClick={handleApplyNow}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white font-semibold text-xs sm:text-sm shadow-md shadow-violet-600/20 transition-all duration-200 cursor-pointer group/btn"
          >
            <span>Open Job URL to Apply</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
