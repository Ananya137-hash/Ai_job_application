import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  Settings,
  Mail,
  User,
  LogOut,
  Trash2,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Clock,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import DeleteAccountModal from '../../components/dashboard/DeleteAccountModal'

function GoogleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...props}>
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

export default function ProfileSettingsPage() {
  const { user, profile, changeGoogleAccount, signOut } = useAuth()
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isChangingGoogle, setIsChangingGoogle] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  const userEmail = user?.email || 'No email attached'
  const userAvatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  const provider =
    user?.app_metadata?.provider ||
    user?.user_metadata?.provider_id ||
    (user?.app_metadata?.providers && user.app_metadata.providers[0]) ||
    'google'

  const isGoogleAccount = provider.includes('google') || userEmail.endsWith('@gmail.com')

  // Change Google Account handler
  const handleChangeGoogleAccount = async () => {
    try {
      setIsChangingGoogle(true)
      toast.info('Redirecting to Google to choose an account...')
      await changeGoogleAccount()
    } catch (err) {
      console.error('Error changing Google account:', err)
      toast.error(err.message || 'Failed to initiate Google account switch.')
      setIsChangingGoogle(false)
    }
  }

  // Logout handler
  const handleSignOut = async () => {
    try {
      setIsLoggingOut(true)
      toast.success('Signed out successfully.')
      await signOut()
    } catch (err) {
      console.error('Sign out error:', err)
      toast.error('Could not sign out. Please try again.')
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B2545] dark:text-white tracking-tight">
            Profile Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] mt-1">
            Manage your connected Google account, security preferences, session, and account settings.
          </p>
        </div>

        {/* Header Quick Logout Button */}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isLoggingOut}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl text-xs font-semibold text-[#50657B] dark:text-[#8DA9C4] hover:text-rose-600 dark:hover:text-rose-400 bg-white dark:bg-[#13315C] hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 hover:border-rose-300 dark:hover:border-rose-900 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isLoggingOut ? 'Signing Out...' : 'Logout'}</span>
        </button>
      </div>

      {/* 2. Connected Google Account & Identity Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-[#8DA9C4]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#1D4ED8]/25 dark:text-[#60A5FA] flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B2545] dark:text-white">
                Account & Authentication
              </h2>
              <p className="text-xs text-[#50657B] dark:text-[#8DA9C4]">
                Current login provider and email associated with AppliBot
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEF2F7] dark:bg-[#081D37] border border-[#8DA9C4]/30 text-[11px] font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Active Session</span>
          </div>
        </div>

        {/* User Card Details */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F7F9FC] dark:bg-[#081D37] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
          <div className="flex items-center gap-3.5 min-w-0">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={displayName}
                className="w-12 h-12 rounded-xl object-cover border border-[#8DA9C4]/40 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center font-bold text-base shrink-0 shadow-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#0B2545] dark:text-white truncate">
                  {displayName}
                </span>
                {isGoogleAccount && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                    <GoogleIcon className="w-3 h-3" />
                    Google
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#50657B] dark:text-[#8DA9C4] mt-0.5 truncate">
                <Mail className="w-3 h-3 shrink-0" />
                <span className="truncate">{userEmail}</span>
              </div>
            </div>
          </div>

          {/* Action: Change Login Google Account */}
          <button
            type="button"
            onClick={handleChangeGoogleAccount}
            disabled={isChangingGoogle}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#EEF2F7] dark:bg-[#13315C] dark:hover:bg-[#1D4ED8]/20 border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 text-xs font-semibold text-[#0B2545] dark:text-[#F7F9FC] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm shrink-0"
          >
            <GoogleIcon className="w-4 h-4" />
            <span>{isChangingGoogle ? 'Opening Google...' : 'Change Login Google Account'}</span>
          </button>
        </div>

        <p className="text-xs text-[#50657B] dark:text-[#8DA9C4] leading-relaxed">
          Need to sign in with a different Gmail? Clicking <strong>Change Login Google Account</strong> will open Google&apos;s account selector so you can choose or switch your Google account.
        </p>
      </div>

      {/* 3. Session & Logout Section */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#8DA9C4]/20 pb-4">
          <div className="w-9 h-9 rounded-xl bg-[#EEF2F7] dark:bg-[#081D37] text-[#0B2545] dark:text-[#F7F9FC] flex items-center justify-center font-bold">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0B2545] dark:text-white">
              Session Management
            </h2>
            <p className="text-xs text-[#50657B] dark:text-[#8DA9C4]">
              Sign out from this device to end your active workspace session
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F7F9FC] dark:bg-[#081D37] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
          <div>
            <p className="text-xs font-semibold text-[#0B2545] dark:text-white">
              Active Browser Session
            </p>
            <p className="text-[11px] text-[#50657B] dark:text-[#8DA9C4] mt-0.5">
              Securely sign out of your account on this browser.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isLoggingOut}
            className="px-4 py-2.5 rounded-xl bg-[#EEF2F7] hover:bg-rose-50 dark:bg-[#13315C] dark:hover:bg-rose-950/50 border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 hover:border-rose-400 text-xs font-semibold text-[#50657B] hover:text-rose-600 dark:text-[#8DA9C4] dark:hover:text-rose-400 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>{isLoggingOut ? 'Signing Out...' : 'Sign Out / Logout'}</span>
          </button>
        </div>
      </div>

      {/* 4. Danger Zone: Delete Account */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#13315C] border border-rose-200 dark:border-rose-900/50 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 border-b border-rose-100 dark:border-rose-900/40 pb-4">
          <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center font-bold">
            <Trash2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-rose-600 dark:text-rose-400">
              Delete Account
            </h2>
            <p className="text-xs text-[#50657B] dark:text-[#8DA9C4]">
              Permanent account termination and data purge
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40">
          <div className="space-y-1">
            <p className="text-xs font-bold text-rose-900 dark:text-rose-200">
              Delete Account
            </p>
            <p className="text-xs text-rose-700 dark:text-rose-300/90 leading-relaxed max-w-xl">
              Permanently erase your candidate profile, uploaded resumes, job applications, and login credentials. For security, deletion requires confirming your Gmail address and entering a 6-digit verification code sent to that Gmail.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-rose-600/20 shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* 5. Delete Account Confirmation Modal */}
      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </div>
  )
}
