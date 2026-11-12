import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import { Bookmark, Briefcase, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import DualApplyModal from '../../components/jobs/DualApplyModal'
import {
  getSavedJobs,
  toggleJobSaved,
} from '../../services/jobsService'
import { MANUAL_APPLY_CONFIRMED_EVENT } from '../../lib/manualApplyTracker'

export default function SavedJobsPage() {
  const { user } = useAuth()
  const userId = user?.id
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [activeApplyingJob, setActiveApplyingJob] = useState(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)

  const loadSaved = useCallback(async () => {
    setError(null)
    try {
      const data = await getSavedJobs(userId)
      setJobs(data || [])
    } catch (err) {
      console.error('Error loading saved jobs:', err)
      setError(err.message || 'Failed to load saved jobs.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadSaved()
    })
    return () => {
      active = false
    }
  }, [loadSaved])

  useEffect(() => {
    const handleManualConfirmed = (e) => {
      const confirmedJob = e?.detail?.job
      if (!confirmedJob) return
      setJobs((prev) =>
        prev.map((item) =>
          item.id === confirmedJob.id
            ? {
                ...item,
                applied_status: true,
                application_status: 'applied',
                apply_method: 'manual',
              }
            : item
        )
      )
    }

    window.addEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleManualConfirmed)
    return () => {
      window.removeEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleManualConfirmed)
    }
  }, [])

  const handleSaveToggle = async (job, newSavedStatus) => {
    if (!newSavedStatus) {
      setJobs((prev) => prev.filter((j) => j.id !== job.id))
      toast.info(`Removed "${job.title}" from Saved Jobs.`)
    } else {
      toast.success('Job saved.')
    }
    await toggleJobSaved(job.id, newSavedStatus, userId)
  }

  const handleApplyClick = (job) => {
    setActiveApplyingJob(job)
    setIsApplyModalOpen(true)
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E5F5] dark:border-violet-400/15 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-[#F8F7FF] tracking-tight">
            Saved Jobs
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
            Jobs bookmarked for review and tracking.
          </p>
        </div>

        <ApplicationStatusTabs savedCount={jobs.length} />
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <JobsErrorState errorMessage={error} onRetry={loadSaved} />
      ) : jobs.length === 0 ? (
        <div className="w-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center violet-card-shadow">
          <div className="w-16 h-16 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center mb-4">
            <Bookmark className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-2">
            No Saved Jobs Yet
          </h3>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-md leading-relaxed mb-6">
            When you browse opportunities on the Home or Jobs page, click the bookmark icon on any job card to save it here.
          </p>
          <Link
            to="/dashboard/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold shadow-md shadow-violet-600/20 transition-all"
          >
            <Briefcase className="w-4 h-4" />
            <span>Browse Opportunities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-[#6B7280] dark:text-[#A19EB8]">
            <span>
              You have <strong className="text-[#1F2937] dark:text-white">{jobs.length}</strong> saved{' '}
              {jobs.length === 1 ? 'position' : 'positions'}
            </span>
          </div>
          {jobs.map((job) => (
            <JobCard
              key={job.id || `${job.company}-${job.title}`}
              job={job}
              onSaveToggle={handleSaveToggle}
              onApplyClick={handleApplyClick}
              isSaved={true}
              isApplied={Boolean(job.applied_status) || job.applied_status === 'applied'}
              applicationStatus={job.application_status || null}
              applyMethod={job.apply_method || null}
            />
          ))}
        </div>
      )}

      {/* Dual Apply Dialog */}
      <DualApplyModal
        isOpen={isApplyModalOpen}
        job={activeApplyingJob}
        onClose={() => setIsApplyModalOpen(false)}
        onAppliedSuccess={(j) => {
          setJobs((prev) =>
            prev.map((item) => (item.id === j.id ? { ...item, applied_status: true } : item))
          )
        }}
      />
    </div>
  )
}
