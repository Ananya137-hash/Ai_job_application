import { Fragment, useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import {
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
  RotateCcw,
  Edit3,
} from 'lucide-react'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../../components/ui/table'
import { getUserApplications, resumeApplication } from '../../services/jobsService'
import { getPlatformMeta } from '../../lib/platforms'
import { startManualApply, MANUAL_APPLY_CONFIRMED_EVENT } from '../../lib/manualApplyTracker'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'
import MissingFieldsModal from '../../components/jobs/MissingFieldsModal'
import { toast } from 'sonner'

export default function ApplicationStatusPage() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [resumingId, setResumingId] = useState(null)
  const [activeMissingApp, setActiveMissingApp] = useState(null)
  const [isMissingModalOpen, setIsMissingModalOpen] = useState(false)

  const handleOpenMissingModal = (app) => {
    setActiveMissingApp(app)
    setIsMissingModalOpen(true)
  }

  const loadApplications = useCallback(async () => {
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

  const handleManualRefresh = () => {
    setLoading(true)
    loadApplications()
  }

  const handleManualApplyFromStatus = (app) => {
    const job = app.job || {}
    const targetJob = {
      ...job,
      id: app.job_id || job.id,
      user_id: app.user_id || job.user_id || user?.id,
      platform: app.platform || job.platform || job.source_platform,
    }
    const opened = startManualApply(targetJob)
    if (!opened) {
      toast.error('Application URL is not available for this job.')
      return
    }
    toast.info('Opened application portal. Return here after applying to confirm.')
  }

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadApplications()
    })
    const handleConfirmed = () => {
      loadApplications()
    }
    window.addEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleConfirmed)
    const interval = setInterval(loadApplications, 10000)
    return () => {
      active = false
      window.removeEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleConfirmed)
      clearInterval(interval)
    }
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

  const filteredApps = applications.filter((app) => {
    if (filter === 'all') return true
    if (filter === 'active') return ['in_queue', 'scanning', 'filling'].includes(app.status)
    if (filter === 'missing_info') return app.status === 'missing_info'
    if (filter === 'applied') return app.status === 'applied'
    if (filter === 'failed') return ['failed', 'needs_review'].includes(app.status)
    return app.status === filter
  })

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'in_queue':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25 text-xs font-semibold whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span>In Queue</span>
          </span>
        )
      case 'scanning':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25 text-xs font-semibold whitespace-nowrap">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Scanning</span>
          </span>
        )
      case 'missing_info':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold whitespace-nowrap">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Missing Info</span>
          </span>
        )
      case 'filling':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/25 text-xs font-semibold whitespace-nowrap">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Filling</span>
          </span>
        )
      case 'applied':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Applied</span>
          </span>
        )
      case 'needs_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold whitespace-nowrap">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Needs Review</span>
          </span>
        )
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-semibold whitespace-nowrap">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Failed</span>
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F7FF] dark:bg-[#241F3D] text-[#6B7280] dark:text-[#A19EB8] border border-[#E9E5F5] dark:border-violet-400/20 text-xs font-semibold capitalize whitespace-nowrap">
            {status}
          </span>
        )
    }
  }

  const renderActions = (app) => {
    const isMissingInfo = app.status === 'missing_info'
    const sessionId = app.browserbase_session_id

    return (
      <div className="flex items-center gap-2 flex-wrap">
        {sessionId && (
          <a
            href={
              sessionId.startsWith('mock-') || sessionId.startsWith('fallback-')
                ? '#'
                : `https://browserbase.com/sessions/${sessionId}`
            }
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white text-[11px] font-mono transition-colors"
            title="View Browserbase Cloud Session Recording"
          >
            <Terminal className="w-3 h-3 text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>Session</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {isMissingInfo && (
          <button
            type="button"
            onClick={() => handleOpenMissingModal(app)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Fill Missing Data</span>
          </button>
        )}

        {app.status === 'needs_review' && (
          <>
            <button
              type="button"
              onClick={() => handleManualApplyFromStatus(app)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Apply Manually</span>
            </button>
            <button
              type="button"
              onClick={() => handleResume(app.id)}
              disabled={resumingId === app.id}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F8F7FF] dark:bg-[#241F3D] hover:bg-[#F3E8FF] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </>
        )}

        {app.status === 'failed' && (
          <button
            type="button"
            onClick={() => handleResume(app.id)}
            disabled={resumingId === app.id}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] hover:bg-[#E9D5FF] text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        )}

        {!sessionId && !isMissingInfo && app.status !== 'needs_review' && app.status !== 'failed' && (
          <span className="text-[11px] text-[#6B7280] dark:text-[#A19EB8]">Tracked</span>
        )}
      </div>
    )
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E5F5] dark:border-violet-400/15 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-[#F8F7FF] tracking-tight">
            Application Status Board
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
            Real-time status tracking for your saved, applied, and active job submissions.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 text-[#7C3AED] dark:text-[#C4B5FD] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer shadow-2xs"
            title="Refresh status board"
            aria-label="Refresh status board"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-2 border ${
              filter === tab.key
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white border-transparent shadow-md shadow-violet-600/20'
                : 'bg-white dark:bg-[#181528] text-[#6B7280] dark:text-[#A19EB8] border-[#E9E5F5] dark:border-violet-400/18 hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] hover:text-[#1F2937] dark:hover:text-white'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                filter === tab.key
                  ? 'bg-white/20 text-white'
                  : 'bg-[#F8F7FF] dark:bg-[#131122] text-[#6B7280] dark:text-[#A19EB8]'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Applications Content */}
      {loading && applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#7C3AED] dark:text-[#A78BFA]" />
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8]">Loading application statuses...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="w-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center violet-card-shadow">
          <div className="w-16 h-16 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center mb-4">
            <Bot className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-2">
            No Applications in this View
          </h3>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-md leading-relaxed mb-6">
            When you apply to jobs manually or via the AI Agent, their live progress and Browserbase sessions will appear here.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold shadow-md shadow-violet-600/20 transition-all"
          >
            <span>Find Jobs to Apply</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table View (md+) */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Job applications status table"
            className="hidden md:block rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 violet-card-shadow overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
          >
            <Table>
              <caption className="sr-only">Tracked job applications and live automation statuses</caption>
              <TableHeader className="bg-[#F8F7FF] dark:bg-[#131122] sticky top-0 z-10">
                <TableRow className="border-b border-[#E9E5F5] dark:border-violet-400/15 hover:bg-transparent">
                  <TableHead scope="col" className="px-5 py-3.5 text-xs font-bold text-[#6B7280] dark:text-[#A19EB8]">
                    Job Title
                  </TableHead>
                  <TableHead scope="col" className="px-4 py-3.5 text-xs font-bold text-[#6B7280] dark:text-[#A19EB8]">
                    Company
                  </TableHead>
                  <TableHead scope="col" className="px-4 py-3.5 text-xs font-bold text-[#6B7280] dark:text-[#A19EB8]">
                    Platform
                  </TableHead>
                  <TableHead scope="col" className="px-4 py-3.5 text-xs font-bold text-[#6B7280] dark:text-[#A19EB8]">
                    Status
                  </TableHead>
                  <TableHead scope="col" className="px-4 py-3.5 text-xs font-bold text-[#6B7280] dark:text-[#A19EB8]">
                    Applied On
                  </TableHead>
                  <TableHead scope="col" className="px-5 py-3.5 text-xs font-bold text-[#6B7280] dark:text-[#A19EB8] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApps.map((app) => {
                  const job = app.job || {}
                  const platformMeta = getPlatformMeta(app.platform || job.platform || job.source_platform)
                  const isAuto = app.apply_method === 'auto'
                  const isMissingInfo = app.status === 'missing_info'
                  const missingList = app.missing_fields || []

                  return (
                    <Fragment key={app.id}>
                      <TableRow className="border-b border-[#E9E5F5] dark:border-violet-400/12 hover:bg-[#F8F7FF]/70 dark:hover:bg-[#241F3D]/40 transition-colors">
                        <TableCell className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center shrink-0 overflow-hidden font-bold text-xs text-[#7C3AED] dark:text-[#C4B5FD]">
                              {job.company_logo ? (
                                <img src={job.company_logo} alt="" className="w-full h-full object-cover" />
                              ) : (
                                job.company?.charAt(0)?.toUpperCase() || 'C'
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-[#1F2937] dark:text-white truncate max-w-[230px]">
                                {job.title || 'Job Opening'}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#6B7280] dark:text-[#A19EB8]">
                                {isAuto ? (
                                  <span className="inline-flex items-center gap-1 text-[#7C3AED] dark:text-[#C4B5FD] font-semibold">
                                    <Bot className="w-3 h-3" />
                                    AI Agent
                                  </span>
                                ) : (
                                  <span>Manual</span>
                                )}
                                {job.location && (
                                  <>
                                    <span>•</span>
                                    <span className="truncate max-w-[130px]">{job.location}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="px-4 py-4 font-semibold text-xs text-[#1F2937] dark:text-[#F8F7FF]">
                          {job.company || 'Employer'}
                        </TableCell>

                        <TableCell className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF]">
                            <img
                              src={platformMeta.logo}
                              alt=""
                              className="w-3.5 h-3.5 object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                              }}
                            />
                            {platformMeta.name}
                          </span>
                        </TableCell>

                        <TableCell className="px-4 py-4">
                          {renderStatusBadge(app.status)}
                        </TableCell>

                        <TableCell className="px-4 py-4 text-xs text-[#6B7280] dark:text-[#A19EB8] font-mono">
                          {app.applied_at
                            ? new Date(app.applied_at).toLocaleDateString()
                            : new Date(app.created_at).toLocaleDateString()}
                        </TableCell>

                        <TableCell className="px-5 py-4 text-right">
                          <div className="flex justify-end">
                            {renderActions(app)}
                          </div>
                        </TableCell>
                      </TableRow>

                      {(app.status === 'needs_review' || (isMissingInfo && missingList.length > 0)) && (
                        <TableRow className="bg-amber-500/8 border-b border-[#E9E5F5] dark:border-violet-400/15 hover:bg-amber-500/10">
                          <TableCell colSpan={6} className="px-5 py-3 whitespace-normal">
                            {app.status === 'needs_review' ? (
                              <div className="flex items-center justify-between gap-3 text-xs">
                                <span className="font-medium text-amber-800 dark:text-amber-200">
                                  Portal may require personal login or manual review{app.error_message ? `: ${app.error_message}` : '.'}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-amber-800 dark:text-amber-300">Required fields to proceed:</span>
                                  {missingList.map((f, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 text-[11px] font-medium"
                                    >
                                      {f}
                                    </span>
                                  ))}
                                </div>
                                <Link
                                  to="/dashboard/profile"
                                  className="text-[#7C3AED] dark:text-[#C4B5FD] font-semibold hover:underline"
                                >
                                  Open Profile →
                                </Link>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-4">
            {filteredApps.map((app) => {
              const job = app.job || {}
              const platformMeta = getPlatformMeta(app.platform || job.platform || job.source_platform)
              const isAuto = app.apply_method === 'auto'
              const isMissingInfo = app.status === 'missing_info'
              const missingList = app.missing_fields || []

              return (
                <div
                  key={app.id}
                  className="bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-2xl p-5 violet-card-shadow space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center shrink-0 overflow-hidden font-bold text-sm text-[#7C3AED] dark:text-[#C4B5FD]">
                        {job.company_logo ? (
                          <img src={job.company_logo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          job.company?.charAt(0)?.toUpperCase() || 'C'
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#1F2937] dark:text-white truncate">
                          {job.title || 'Job Opening'}
                        </h3>
                        <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-3 h-3 shrink-0" />
                          <span>{job.company || 'Employer'}</span>
                        </p>
                      </div>
                    </div>
                    {renderStatusBadge(app.status)}
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A19EB8] flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] font-medium">
                        {platformMeta.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] font-semibold">
                        {isAuto ? 'AI Agent' : 'Manual'}
                      </span>
                    </div>
                    <span className="font-mono">
                      {app.applied_at
                        ? new Date(app.applied_at).toLocaleDateString()
                        : new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {isMissingInfo && missingList.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-1.5">
                      <p className="font-semibold text-amber-800 dark:text-amber-300">Required fields:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {missingList.map((f, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 text-[11px]">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center justify-between">
                    {renderActions(app)}
                  </div>
                </div>
              )
            })}
          </div>
        </>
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
