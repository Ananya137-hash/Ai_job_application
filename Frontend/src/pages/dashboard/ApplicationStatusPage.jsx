import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import {
  Send,
  Sparkles,
  Bot,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Loader2,
  RefreshCw,
  Building2,
  Terminal,
  ArrowRight,
  Filter,
  Check,
  RotateCcw,
  Edit3
} from 'lucide-react'
import { getUserApplications, resumeApplication, recordManualApply } from '../../services/jobsService'
import { getPlatformMeta } from '../../lib/platforms'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'
import MissingFieldsModal from '../../components/jobs/MissingFieldsModal'
import { toast } from 'sonner'

export default function ApplicationStatusPage() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // 'all', 'in_queue', 'scanning', 'missing_info', 'applied', 'failed'
  const [resumingId, setResumingId] = useState(null)
  const [activeMissingApp, setActiveMissingApp] = useState(null)
  const [isMissingModalOpen, setIsMissingModalOpen] = useState(false)

  const handleOpenMissingModal = (app) => {
    setActiveMissingApp(app)
    setIsMissingModalOpen(true)
  }

  const handleManualApplyFromStatus = async (app) => {
    const job = app.job || {}
    const jobUrl = job.job_url || job.source_url
    if (jobUrl) {
      window.open(jobUrl, '_blank', 'noopener,noreferrer')
    }
    toast.success('Opened application portal. Complete submission with your personal login.')
    try {
      await recordManualApply(app.job_id || job.id, user?.id)
      loadApplications()
    } catch (err) {
      console.warn('Manual apply record warning:', err)
    }
  }

  const loadApplications = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getUserApplications()
      setApplications(data || [])
    } catch (err) {
      console.error('Error fetching applications:', err)
      toast.error('Could not load application status board.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadApplications()
    // Poll every 10 seconds for live background FastAPI/Browserbase status updates
    const interval = setInterval(loadApplications, 10000)
    return () => clearInterval(interval)
  }, [loadApplications])

  const handleResume = async (appId) => {
    setResumingId(appId)
    try {
      const res = await resumeApplication(appId)
      if (res.success) {
        toast.success('Application resumed! Background submission is running.')
        loadApplications()
      } else {
        toast.error(res.error || 'Failed to resume application')
      }
    } catch (err) {
      toast.error(err.message || 'Error resuming application')
    } finally {
      setResumingId(null)
    }
  }

  // Filter applications
  const filteredApps = applications.filter((app) => {
    if (filter === 'all') return true
    if (filter === 'active') return ['in_queue', 'scanning', 'filling'].includes(app.status)
    if (filter === 'missing_info') return app.status === 'missing_info'
    if (filter === 'applied') return app.status === 'applied'
    if (filter === 'failed') return ['failed', 'needs_review'].includes(app.status)
    return app.status === filter
  })

  // Format Status Badge
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'in_queue':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span>In Queue</span>
          </span>
        )
      case 'scanning':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-semibold">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Scanning Form Fields</span>
          </span>
        )
      case 'missing_info':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/25 text-xs font-semibold">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Missing Profile Info</span>
          </span>
        )
      case 'filling':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-semibold">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Filling Form & Resume</span>
          </span>
        )
      case 'applied':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Applied</span>
          </span>
        )
      case 'needs_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-semibold">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Needs Review</span>
          </span>
        )
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/25 text-xs font-semibold">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Submission Failed</span>
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold capitalize">
            {status}
          </span>
        )
    }
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
            <Send className="w-3.5 h-3.5" />
            <span>Autonomous Pipeline</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Application Status Board
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time status tracking for manual and AI autopilot job submissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadApplications}
            disabled={loading}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh status board"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
          <ApplicationStatusTabs />
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { key: 'all', label: 'All Applications', count: applications.length },
          {
            key: 'active',
            label: 'Active / Queue',
            count: applications.filter((a) => ['in_queue', 'scanning', 'filling'].includes(a.status)).length,
          },
          {
            key: 'missing_info',
            label: 'Missing Profile Info',
            count: applications.filter((a) => a.status === 'missing_info').length,
          },
          {
            key: 'applied',
            label: 'Successfully Applied',
            count: applications.filter((a) => a.status === 'applied').length,
          },
          {
            key: 'failed',
            label: 'Failed / Needs Review',
            count: applications.filter((a) => ['failed', 'needs_review'].includes(a.status)).length,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer flex items-center gap-2 border ${
              filter === tab.key
                ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-sm shadow-indigo-950/50'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                filter === tab.key ? 'bg-indigo-500/30 text-indigo-200' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Applications List */}
      {loading && applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
          <p className="text-sm text-slate-400">Loading application statuses...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
            <Bot className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-100 mb-2">
            No Applications in this View
          </h3>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
            When you apply to jobs manually or via the AI Agent, their live progress and Browserbase sessions will appear here.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
          >
            <span>Find Jobs to Apply</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const job = app.job || {}
            const platformMeta = getPlatformMeta(app.platform || job.platform || job.source_platform)
            const isAuto = app.apply_method === 'auto'
            const isMissingInfo = app.status === 'missing_info'
            const missingList = app.missing_fields || []
            const sessionId = app.browserbase_session_id

            return (
              <div
                key={app.id}
                className="group relative bg-slate-900/90 border border-slate-800/80 hover:border-slate-700/80 rounded-3xl p-5 sm:p-6 transition-all duration-200 shadow-xl"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left: Job & Platform Info */}
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden shadow-inner p-1">
                      {job.company_logo ? (
                        <img
                          src={job.company_logo}
                          alt={job.company}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 to-violet-600/30 rounded-xl flex items-center justify-center text-indigo-300 font-bold">
                          {job.company?.charAt(0)?.toUpperCase() || 'C'}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="text-base sm:text-lg font-bold text-white truncate">
                          {job.title || 'Job Opening'}
                        </h3>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${platformMeta.badgeClass}`}
                        >
                          <img
                            src={platformMeta.logo}
                            alt={platformMeta.name}
                            className="w-3 h-3 object-contain"
                            onError={(e) => {
                              e.target.style.display = 'none'
                            }}
                          />
                          {platformMeta.name}
                        </span>
                        {isAuto ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30">
                            <Bot className="w-3 h-3" />
                            AI Agent
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                            Manual
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                        <span className="flex items-center gap-1 text-slate-300 font-medium">
                          <Building2 className="w-3.5 h-3.5 text-slate-500" />
                          {job.company || 'Employer'}
                        </span>
                        <span>•</span>
                        <span>{job.location || 'Remote / India'}</span>
                        {job.salary && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-400 font-medium">{job.salary}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>
                          {app.applied_at
                            ? `Applied: ${new Date(app.applied_at).toLocaleDateString()}`
                            : `Queued: ${new Date(app.created_at).toLocaleDateString()}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Status Badge & Actions */}
                  <div className="flex items-center gap-3 flex-wrap lg:justify-end">
                    {renderStatusBadge(app.status)}

                    {/* Browserbase Session Debug Link */}
                    {sessionId && (
                      <a
                        href={
                          sessionId.startsWith('mock-') || sessionId.startsWith('fallback-')
                            ? '#'
                            : `https://browserbase.com/sessions/${sessionId}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-mono transition-colors"
                        title="View Browserbase Cloud Session Recording"
                      >
                        <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                        <span>BB: {sessionId.slice(0, 10)}...</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {/* Missing Info -> Fill Missing Data Option & Profile Link */}
                    {isMissingInfo && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenMissingModal(app)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Fill Missing Data</span>
                        </button>
                        <Link
                          to="/dashboard/profile"
                          className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-2 px-1"
                        >
                          Profile
                        </Link>
                      </div>
                    )}

                    {/* Needs Review -> Apply Manually & Retry */}
                    {app.status === 'needs_review' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleManualApplyFromStatus(app)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-bold transition-all cursor-pointer shadow-md shadow-amber-950/20"
                          title="Open external job portal to apply manually"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Apply Manually</span>
                        </button>
                        <button
                          onClick={() => handleResume(app.id)}
                          disabled={resumingId === app.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                          title="Retry AI automation"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Retry</span>
                        </button>
                      </div>
                    )}

                    {/* Failed -> Retry Button */}
                    {app.status === 'failed' && (
                      <button
                        onClick={() => handleResume(app.id)}
                        disabled={resumingId === app.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Sub-Alert if Needs Review / Blocked */}
                {app.status === 'needs_review' && (
                  <div className="mt-4 pt-3.5 border-t border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-amber-500/10 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 p-4 rounded-b-3xl">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-amber-300">
                          May be requests are blocked or portal requires personal login — preferred to apply manually.
                        </span>
                        {app.error_message && (
                          <span className="block text-slate-300 text-[11px] mt-0.5">
                            {app.error_message}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleManualApplyFromStatus(app)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow-sm shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Apply Manually</span>
                    </button>
                  </div>
                )}

                {/* Sub-Alert if Missing Info with Option to Fill Missing Data */}
                {isMissingInfo && missingList.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-amber-500/5 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 p-4 rounded-b-3xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-amber-300">Required fields to proceed:</span>
                      {missingList.map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[11px]"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        onClick={() => handleOpenMissingModal(app)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer shadow-xs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Fill Missing Data</span>
                      </button>
                      <Link
                        to="/dashboard/profile"
                        className="text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2 shrink-0"
                      >
                        Profile →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Missing Fields Dialog */}
      <MissingFieldsModal
        isOpen={isMissingModalOpen}
        onClose={() => {
          setIsMissingModalOpen(false)
          setActiveMissingApp(null)
        }}
        missingFields={activeMissingApp?.missing_fields || []}
        applicationId={activeMissingApp?.id}
        job={activeMissingApp?.job}
        onSaved={() => {
          loadApplications()
          setIsMissingModalOpen(false)
          setActiveMissingApp(null)
        }}
      />
    </div>
  )
}
