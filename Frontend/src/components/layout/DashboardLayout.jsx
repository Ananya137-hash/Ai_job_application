import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { SidebarProvider, SidebarInset } from '../ui/sidebar'
import { TooltipProvider } from '../ui/tooltip'
import AppSidebar from './AppSidebar'
import DashboardHeader from './DashboardHeader'
import OnboardingModal from '../onboarding/OnboardingModal'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'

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
      className="bg-[#F7F9FC] dark:bg-[#0B2545] text-[#0B2545] dark:text-[#F7F9FC] min-h-screen"
    >
      <TooltipProvider delay={100}>
        <div className="min-h-screen w-full bg-[#F7F9FC] dark:bg-[#0B2545] text-[#0B2545] dark:text-[#F7F9FC] flex relative selection:bg-[#1D4ED8]/20 selection:text-[#1D4ED8] transition-colors duration-200">
          {/* Ambient Background Glow (Corporate Cloud subtle tint) */}
          <div className="fixed top-[-5%] left-1/4 w-[600px] h-[300px] bg-[#1D4ED8]/5 dark:bg-[#1D4ED8]/10 rounded-full blur-[140px] pointer-events-none z-0" />
          <div className="fixed top-[20%] right-[-5%] w-[400px] h-[400px] bg-[#8DA9C4]/10 dark:bg-[#8DA9C4]/5 rounded-full blur-[130px] pointer-events-none z-0" />

          {/* Collapsible Sidebar */}
          <AppSidebar />

          {/* Main Inset with Header and Page Content */}
          <SidebarInset className="bg-transparent flex-1 flex flex-col min-w-0 relative z-10 overflow-x-hidden">
            <DashboardHeader />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children || <Outlet />}
            </main>
          </SidebarInset>

          {/* Non-closable Onboarding Modal for First-time Users */}
          <OnboardingModal
            isOpen={showOnboarding && !checkingOnboarding}
            onComplete={() => setShowOnboarding(false)}
          />
        </div>
      </TooltipProvider>
    </SidebarProvider>
  )
}
