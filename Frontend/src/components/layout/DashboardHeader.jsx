import React, { useState, useRef, useEffect } from 'react'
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
  ShieldAlert,
} from 'lucide-react'
import ThemeToggle from '../ui/ThemeToggle'
import DeleteAccountModal from '../dashboard/DeleteAccountModal'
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

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const dropdownRef = useRef(null)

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

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close dropdown on route change
  useEffect(() => {
    setIsDropdownOpen(false)
  }, [location.pathname])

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
      <header className="sticky top-0 z-30 h-16 border-b border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 bg-white/80 dark:bg-[#0B2545]/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4 transition-colors duration-200">
        {/* Left: Sidebar Trigger & Clean Breadcrumbs */}
        <div className="flex items-center gap-3">
          <SidebarTrigger className="text-[#0B2545] dark:text-[#8DA9C4] hover:text-[#1D4ED8] dark:hover:text-[#F7F9FC] hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] p-2 rounded-xl transition-colors cursor-pointer" />

          <div className="h-4 w-px bg-[#8DA9C4]/30 hidden sm:block" />

          <nav className="flex items-center gap-1.5 text-xs text-[#50657B] dark:text-[#8DA9C4]">
            <Link
              to="/dashboard"
              className="hover:text-[#1D4ED8] dark:hover:text-[#F7F9FC] transition-colors font-semibold text-[#0B2545] dark:text-[#F7F9FC]"
            >
              AppliBot
            </Link>
            {location.pathname !== '/dashboard' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#8DA9C4]" />
                <span className="text-[#0B2545] dark:text-[#F7F9FC] font-medium">
                  {currentTitle}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Theme Toggle & Profile Settings Bar / Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {/* Interactive Profile Settings Bar */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-label="Profile settings menu"
              aria-expanded={isDropdownOpen}
              className={`flex items-center gap-2 p-1 sm:pr-2.5 rounded-xl border text-xs font-medium transition-all duration-200 cursor-pointer ${
                isDropdownOpen
                  ? 'bg-[#1D4ED8]/10 dark:bg-[#1D4ED8]/20 border-[#1D4ED8]/40 text-[#1D4ED8] dark:text-white shadow-sm'
                  : 'bg-[#EEF2F7] hover:bg-[#E0EBF7] dark:bg-[#13315C] dark:hover:bg-[#1A3F75] border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 text-[#0B2545] dark:text-[#F7F9FC]'
              }`}
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={displayName}
                  className="w-7 h-7 rounded-lg object-cover border border-[#8DA9C4]/40 shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#1D4ED8]/25 dark:text-[#F7F9FC] flex items-center justify-center font-bold text-xs border border-[#1D4ED8]/20 shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline-block max-w-[120px] truncate text-left">
                {displayName}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#8DA9C4] transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                }`}
              />
            </button>

            {/* Profile Settings Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#0B2545] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* User Info Header */}
                <div className="p-3.5 border-b border-[#8DA9C4]/20 bg-[#F7F9FC] dark:bg-[#081D37]">
                  <p className="font-bold text-xs text-[#0B2545] dark:text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-[#50657B] dark:text-[#8DA9C4] truncate mt-0.5 font-mono">
                    {userEmail}
                  </p>
                  <div className="inline-flex items-center gap-1 mt-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                    <GoogleIcon className="w-3 h-3" />
                    <span>Google Login Active</span>
                  </div>
                </div>

                {/* Navigation Options */}
                <div className="p-1.5 space-y-0.5">
                  <Link
                    to="/dashboard/settings"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#0B2545] dark:text-[#F7F9FC] hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                    <span>Profile Settings</span>
                  </Link>

                  <Link
                    to="/dashboard/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#0B2545] dark:text-[#F7F9FC] hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] transition-colors"
                  >
                    <User className="w-4 h-4 text-[#50657B] dark:text-[#8DA9C4]" />
                    <span>Candidate Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleSwitchGoogleAccount}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#0B2545] dark:text-[#F7F9FC] hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] transition-colors text-left cursor-pointer"
                  >
                    <GoogleIcon className="w-4 h-4 shrink-0" />
                    <span>Change Login Google Account</span>
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-[#8DA9C4]/20 my-1" />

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
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#50657B] dark:text-[#8DA9C4] hover:text-[#0B2545] dark:hover:text-white hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] transition-colors text-left cursor-pointer"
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
            onClick={handleSignOutClick}
            title="Sign out"
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-[#EEF2F7] hover:bg-rose-50 dark:bg-[#13315C] dark:hover:bg-rose-950/40 border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 hover:border-rose-400 text-[#50657B] hover:text-rose-600 dark:text-[#8DA9C4] dark:hover:text-rose-400 text-xs font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-sm"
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
