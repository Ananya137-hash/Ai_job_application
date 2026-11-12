import { useState, useRef, useEffect } from 'react'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { SidebarTrigger } from '../ui/sidebar'
import {
  LogOut,
  ChevronRight,
  ChevronDown,
  Settings,
  User,
  Trash2,
  Bell,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import ThemeToggle from '../ui/ThemeToggle'
import DeleteAccountModal from '../dashboard/DeleteAccountModal'
import { getMissingInfoApplications } from '../../services/jobsService'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'
import { toast } from 'sonner'

function GoogleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  )
}

export default function DashboardHeader() {
  const { user, profile, signOut, changeGoogleAccount } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [dropdownPath, setDropdownPath] = useState(null)
  const [pendingPath, setPendingPath] = useState(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [missingInfoApps, setMissingInfoApps] = useState([])
  const dropdownRef = useRef(null)
  const pendingRef = useRef(null)

  const isDropdownOpen = dropdownPath === location.pathname
  const isPendingOpen = pendingPath === location.pathname
  const setIsDropdownOpen = (updater) => {
    setDropdownPath((prev) => {
      const currentlyOpen = prev === location.pathname
      const next = typeof updater === 'function' ? updater(currentlyOpen) : updater
      return next ? location.pathname : null
    })
  }
  const setIsPendingOpen = (updater) => {
    setPendingPath((prev) => {
      const currentlyOpen = prev === location.pathname
      const next = typeof updater === 'function' ? updater(currentlyOpen) : updater
      return next ? location.pathname : null
    })
  }

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  const userEmail = user?.email || ''
  const userAvatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  const completeness = calculateProfileCompleteness(profile)
  const pendingActionCount = missingInfoApps.length + (completeness.incomplete.length > 0 ? 1 : 0)

  // Fetch any missing-info applications for the in-app Pending Actions popover
  useEffect(() => {
    let active = true
    if (user?.id) {
      getMissingInfoApplications()
        .then((apps) => {
          if (active && Array.isArray(apps)) setMissingInfoApps(apps)
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [user?.id, location.pathname])

  // Close popovers on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownPath(null)
      }
      if (pendingRef.current && !pendingRef.current.contains(event.target)) {
        setPendingPath(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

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
        return 'Billing & Plan'
      case '/dashboard/settings':
        return 'Profile Settings'
      default:
        return 'Dashboard'
    }
  }

  const currentTitle = getBreadcrumbTitle(location.pathname)

  const handleSwitchGoogleAccount = async () => {
    try {
      setIsDropdownOpen(false)
      toast.info('Opening Google account picker...')
      await changeGoogleAccount()
    } catch (err) {
      console.error('Error changing Google account:', err)
      toast.error('Failed to change Google account.')
    }
  }

  const handleSignOutClick = async () => {
    try {
      setIsDropdownOpen(false)
      toast.success('Signed out successfully.')
      await signOut()
      navigate('/signin')
    } catch (err) {
      console.error('Sign out error:', err)
      toast.error('Sign out failed.')
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-[#E9E5F5] dark:border-violet-400/15 bg-white/85 dark:bg-[#0F0D1A]/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4 transition-colors duration-200">
        {/* Left: Sidebar Trigger & Clean Breadcrumbs */}
        <div className="flex items-center gap-3">
          <SidebarTrigger className="text-[#1F2937] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-[#F8F7FF] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#1E1A33] p-2 rounded-xl transition-colors cursor-pointer" />

          <div className="h-4 w-px bg-[#E9E5F5] dark:bg-violet-400/20 hidden sm:block" />

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#A19EB8]">
            <Link
              to="/dashboard"
              className="hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] transition-colors font-semibold text-[#1F2937] dark:text-[#F8F7FF]"
            >
              AppliBot
            </Link>
            {location.pathname !== '/dashboard' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] dark:text-[#A19EB8]" />
                <span className="text-[#7C3AED] dark:text-[#C4B5FD] font-semibold">
                  {currentTitle}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Pending Actions Popover, Theme Toggle & Profile Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* In-App Pending Actions Indicator */}
          <div className="relative" ref={pendingRef}>
            <button
              type="button"
              onClick={() => setIsPendingOpen((prev) => !prev)}
              aria-label="Pending profile and application actions"
              aria-expanded={isPendingOpen}
              className="relative p-2 rounded-xl border border-[#E9E5F5] dark:border-violet-400/20 bg-white dark:bg-[#1E1A33] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {pendingActionCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#F59E0B] ring-2 ring-white dark:ring-[#0F0D1A]" />
              )}
            </button>

            {isPendingOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#1E1A33] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-3.5 border-b border-[#E9E5F5] dark:border-violet-400/15 bg-[#F8F7FF] dark:bg-[#181528] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1F2937] dark:text-white">
                    Pending Actions
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD]">
                    {pendingActionCount} item{pendingActionCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="p-2.5 space-y-2 max-h-72 overflow-y-auto">
                  {missingInfoApps.map((app) => (
                    <Link
                      key={app.id}
                      to="/dashboard/applications"
                      onClick={() => setIsPendingOpen(false)}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/25 transition-colors"
                    >
                      <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#1F2937] dark:text-white truncate">
                          Missing info for {app.platform || 'Application'}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                          {(app.missing_fields || []).join(', ') || 'Complete required fields'}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                    </Link>
                  ))}

                  {completeness.incomplete.length > 0 ? (
                    <Link
                      to="/dashboard/profile"
                      onClick={() => setIsPendingOpen(false)}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#181528] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/15 transition-colors"
                    >
                      <AlertCircle className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#1F2937] dark:text-white">
                          Profile {completeness.score}% Complete
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                          {completeness.recommendedSteps[0]?.label || 'Complete remaining sections'}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
                    </Link>
                  ) : missingInfoApps.length === 0 ? (
                    <div className="flex items-center gap-2.5 p-3 text-xs text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>All profile and application checks are clear.</span>
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </div>

          <ThemeToggle />

          {/* Interactive Profile Settings Bar */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-label="Profile settings menu"
              aria-expanded={isDropdownOpen}
              className={`flex items-center gap-2 p-1 sm:pr-2.5 rounded-full border text-xs font-medium transition-all duration-200 cursor-pointer ${
                isDropdownOpen
                  ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 border-[#7C3AED]/40 text-[#7C3AED] dark:text-white shadow-sm'
                  : 'bg-white hover:bg-[#F8F7FF] dark:bg-[#1E1A33] dark:hover:bg-[#241F3D] border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF]'
              }`}
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={displayName}
                  className="w-7 h-7 rounded-full object-cover border border-[#E9E5F5] dark:border-violet-400/30 shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline-block max-w-[120px] truncate text-left font-semibold">
                {displayName}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6B7280] dark:text-[#A19EB8] transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180 text-[#7C3AED] dark:text-[#C4B5FD]' : ''
                }`}
              />
            </button>

            {/* Profile Settings Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#1E1A33] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* User Info Header */}
                <div className="p-3.5 border-b border-[#E9E5F5] dark:border-violet-400/15 bg-[#F8F7FF] dark:bg-[#181528]">
                  <p className="font-bold text-xs text-[#1F2937] dark:text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] truncate mt-0.5 font-mono">
                    {userEmail}
                  </p>
                  <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F3E8FF] text-[#7C3AED] dark:bg-[#8B5CF6]/20 dark:text-[#C4B5FD]">
                    <GoogleIcon className="w-3 h-3" />
                    <span>Google Login Active</span>
                  </div>
                </div>

                {/* Navigation Options */}
                <div className="p-1.5 space-y-0.5">
                  <Link
                    to="/dashboard/settings"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
                    <span>Profile Settings</span>
                  </Link>

                  <Link
                    to="/dashboard/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D] transition-colors"
                  >
                    <User className="w-4 h-4 text-[#6B7280] dark:text-[#A19EB8]" />
                    <span>Candidate Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleSwitchGoogleAccount}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D] transition-colors text-left cursor-pointer"
                  >
                    <GoogleIcon className="w-4 h-4 shrink-0" />
                    <span>Change Login Google Account</span>
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-[#E9E5F5] dark:border-violet-400/15 my-1" />

                {/* Danger & Logout Actions */}
                <div className="p-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false)
                      setIsDeleteModalOpen(true)
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-left cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Delete Account...</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSignOutClick}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D] transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Direct Quick Sign Out Button */}
          <button
            type="button"
            onClick={handleSignOutClick}
            title="Sign out"
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-white hover:bg-rose-50 dark:bg-[#1E1A33] dark:hover:bg-rose-950/40 border border-[#E9E5F5] dark:border-violet-400/20 hover:border-rose-300 dark:hover:border-rose-500/40 text-[#6B7280] hover:text-rose-600 dark:text-[#A19EB8] dark:hover:text-rose-400 text-xs font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Delete Account Modal (Accessible from Header Dropdown) */}
      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </>
  )
}
