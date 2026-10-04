import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { SidebarTrigger } from '../ui/sidebar'
import { LogOut, ChevronRight } from 'lucide-react'

export default function DashboardHeader() {
  const { user, profile, signOut } = useAuth()
  const location = useLocation()

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  const userAvatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  // Map route to clean breadcrumb
  const getBreadcrumbTitle = (pathname) => {
    switch (pathname) {
      case '/dashboard':
      case '/dashboard/':
        return 'Home Page'
      case '/dashboard/profile':
        return 'Profile'
      case '/dashboard/jobs':
        return 'Jobs'
      case '/dashboard/resume':
        return 'Resume'
      case '/dashboard/applications':
        return 'Application Status'
      case '/dashboard/applications/saved':
        return 'Saved Jobs'
      case '/dashboard/applications/applied':
        return 'Applied Jobs'
      case '/dashboard/billing':
        return 'Billing / Credits'
      case '/dashboard/settings':
        return 'Profile Settings'
      default:
        return 'Dashboard'
    }
  }

  const currentTitle = getBreadcrumbTitle(location.pathname)

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Sidebar Trigger & Clean Breadcrumbs */}
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 p-2 rounded-xl transition-colors" />

        <div className="h-4 w-px bg-slate-800 hidden sm:block" />

        <nav className="flex items-center gap-1.5 text-xs text-slate-400">
          <Link
            to="/dashboard"
            className="hover:text-slate-200 transition-colors font-medium text-slate-300"
          >
            AppliBot
          </Link>
          {location.pathname !== '/dashboard' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-slate-200 font-medium">
                {currentTitle}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Right: Clean User Pill & Sign Out (No caps pills or loud badges) */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full bg-slate-900/80 border border-slate-800/80 text-xs text-slate-300">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover border border-slate-700"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs border border-indigo-500/20">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="font-medium hidden sm:inline-block max-w-[130px] truncate text-slate-200">
            {displayName}
          </span>
        </div>

        <button
          onClick={() => signOut()}
          title="Sign out"
          className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700/80 text-slate-400 hover:text-rose-400 text-xs font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  )
}
