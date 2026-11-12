import { useState, useEffect, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { toast } from 'sonner'
import { SidebarProvider, SidebarInset } from '../ui/sidebar'
import { TooltipProvider } from '../ui/tooltip'
import AppSidebar from './AppSidebar'
import DashboardHeader from './DashboardHeader'
import OnboardingModal from '../onboarding/OnboardingModal'
import ApplyConfirmationModal from '../jobs/ApplyConfirmationModal'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'
import { recordManualApply, toggleJobSaved } from '../../services/jobsService'
import {
  MANUAL_APPLY_PENDING_EVENT,
  MANUAL_APPLY_CONFIRMED_EVENT,
  JOB_SAVED_EVENT,
  getPendingManualApply,
  markPendingManualApplyLeft,
  clearPendingManualApply,
} from '../../lib/manualApplyTracker'

// Helper function to read the sidebar state cookie
function getSidebarCookie() {
  if (typeof document === 'undefined') return true
  const match = document.cookie.match(/(^|;\s*)sidebar_state=([^;]+)/)
  return match ? match[2] === 'true' : true
}

export default function DashboardLayout({ children }) {
  const defaultOpen = getSidebarCookie()
  const { user, profile, loading } = useAuth()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [checkingOnboarding, setCheckingOnboarding] = useState(true)
  const [confirmingJob, setConfirmingJob] = useState(null)
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const pendingManualRef = useRef(null)

  useEffect(() => {
    const existing = getPendingManualApply()
    if (existing) {
      pendingManualRef.current = {
        job: existing.job,
        openedAt: existing.openedAt || Date.now(),
        hasLeft: Boolean(existing.hasLeftPortal),
      }
    }

    const handlePendingStarted = (e) => {
      const detail = e?.detail
      if (!detail?.job) return
      pendingManualRef.current = {
        job: detail.job,
        openedAt: detail.openedAt || Date.now(),
        hasLeft: false,
      }
    }

    const handleLeave = () => {
      if (!pendingManualRef.current) return
      pendingManualRef.current.hasLeft = true
      markPendingManualApplyLeft()
    }

    const tryOpenConfirm = () => {
      const pending = pendingManualRef.current
      if (!pending) return
      if (document.visibilityState !== 'visible') return
      if (!pending.hasLeft && Date.now() - pending.openedAt < 500) return

      pendingManualRef.current = null
      clearPendingManualApply()
      setConfirmingJob(pending.job)
      setIsConfirmModalOpen(true)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleLeave()
      } else {
        tryOpenConfirm()
      }
    }

    window.addEventListener(MANUAL_APPLY_PENDING_EVENT, handlePendingStarted)
    window.addEventListener('blur', handleLeave)
    window.addEventListener('focus', tryOpenConfirm)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener(MANUAL_APPLY_PENDING_EVENT, handlePendingStarted)
      window.removeEventListener('blur', handleLeave)
      window.removeEventListener('focus', tryOpenConfirm)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const handleConfirmManualApplied = async (job) => {
    if (!job?.id) return
    try {
      const res = await recordManualApply(job.id, job.user_id || user?.id)
      if (!res?.success) {
        toast.error('Could not save application. Please try again.')
        return
      }
      window.dispatchEvent(
        new CustomEvent(MANUAL_APPLY_CONFIRMED_EVENT, {
          detail: { job, method: 'manual' },
        })
      )
      toast.success(
        `Marked "${job.title || 'Job'}" at ${job.company || 'Employer'} as Applied! Listed on Application Status.`
      )
    } catch (err) {
      console.error('Error confirming manual application:', err)
      toast.error('Could not save application. Please try again.')
    }
  }

  const handleSaveForLater = async (job) => {
    if (!job?.id) return
    try {
      const res = await toggleJobSaved(job.id, true, job.user_id || user?.id)
      if (!res?.success) {
        toast.error('Could not save job. Please try again.')
        return
      }
      window.dispatchEvent(
        new CustomEvent(JOB_SAVED_EVENT, {
          detail: { job, savedStatus: true },
        })
      )
      toast.success(`Saved "${job.title || 'Job'}" to Saved Jobs.`)
    } catch (err) {
      console.error('Error saving job for later:', err)
      toast.error('Could not save job. Please try again.')
    }
  }

  useEffect(() => {
    let isMounted = true

    async function evaluateOnboarding() {
      if (loading || !user) {
        if (isMounted) setCheckingOnboarding(false)
        return
      }

      // If user profile has already completed onboarding
      if (profile?.has_completed_onboarding) {
        if (isMounted) {
          setShowOnboarding(false)
          setCheckingOnboarding(false)
        }
        return
      }

      // Check if user already has an uploaded resume in Supabase
      try {
        const { data: resumes, error } = await supabase
          .from('resumes')
          .select('id')
          .eq('user_id', user.id)
          .limit(1)

        if (!error && resumes && resumes.length > 0) {
          if (isMounted) {
            setShowOnboarding(false)
            setCheckingOnboarding(false)
          }
          return
        }
      } catch (err) {
        console.warn('Error checking resumes for onboarding gating:', err)
      }

      // User has not completed onboarding and has no resumes uploaded
      if (isMounted) {
        setShowOnboarding(true)
        setCheckingOnboarding(false)
      }
    }

    evaluateOnboarding()

    return () => {
      isMounted = false
    }
  }, [user, profile, loading])

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={{
        '--sidebar-width': '16.5rem',
        '--sidebar-width-icon': '4.5rem',
      }}
      className="bg-[#F8F7FF] dark:bg-[#0F0D1A] text-[#1F2937] dark:text-[#F8F7FF] min-h-screen"
    >
      <TooltipProvider delay={100}>
        <div className="min-h-screen w-full bg-[#F8F7FF] dark:bg-[#0F0D1A] text-[#1F2937] dark:text-[#F8F7FF] flex relative selection:bg-[#7C3AED]/20 selection:text-[#7C3AED] dark:selection:text-[#C4B5FD] transition-colors duration-200">
          {/* Ambient Soft Violet Background Glow */}
          <div className="fixed top-[-8%] left-1/4 w-[620px] h-[320px] bg-[#7C3AED]/[0.06] dark:bg-[#8B5CF6]/[0.12] rounded-full blur-[140px] pointer-events-none z-0" />
          <div className="fixed top-[22%] right-[-6%] w-[420px] h-[420px] bg-[#A855F7]/[0.05] dark:bg-[#EC4899]/[0.06] rounded-full blur-[140px] pointer-events-none z-0" />

          {/* Collapsible Sidebar */}
          <AppSidebar />

          {/* Main Inset with Header and Page Content */}
          <SidebarInset className="bg-transparent flex-1 flex flex-col min-w-0 relative z-10 overflow-x-hidden">
            <DashboardHeader />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
              {children || <Outlet />}
            </main>
          </SidebarInset>

          {/* Non-closable Onboarding Modal for First-time Users */}
          <OnboardingModal
            isOpen={showOnboarding && !checkingOnboarding}
            onComplete={() => setShowOnboarding(false)}
          />

          {/* Manual Apply Return Confirmation Modal */}
          <ApplyConfirmationModal
            isOpen={isConfirmModalOpen}
            job={confirmingJob}
            onClose={() => {
              setIsConfirmModalOpen(false)
              setConfirmingJob(null)
            }}
            onConfirmApplied={handleConfirmManualApplied}
            onSaveJob={handleSaveForLater}
          />
        </div>
      </TooltipProvider>
    </SidebarProvider>
  )
}
