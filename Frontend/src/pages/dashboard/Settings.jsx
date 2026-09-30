import React, { useState } from 'react'
import {
  Settings as SettingsIcon,
  Shield,
  Key,
  Mail,
  User,
  Clock,
  Fingerprint,
  Bell,
  Sliders,
  LogOut,
  Save,
  CheckCircle2,
  Copy,
  Check,
  AlertTriangle,
  Loader2,
  Lock,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'

export default function Settings() {
  const { user, profile, signOut, refreshProfile } = useAuth()

  // Basic Account Details State
  const [displayName, setDisplayName] = useState(
    profile?.full_name || user?.user_metadata?.full_name || ''
  )
  const [savingDetails, setSavingDetails] = useState(false)
  const [copiedId, setCopiedId] = useState(false)

  // Security / Password State
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)
  const [showPasswordSection, setShowPasswordSection] = useState(false)

  // Preferences State
  const [autoTailor, setAutoTailor] = useState(true)
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(false)
  const [maxDailyApps, setMaxDailyApps] = useState(15)

  // Sign out confirmation state
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const authProvider = user?.app_metadata?.provider || 'Email'
  const isGoogleUser = authProvider.toLowerCase().includes('google')

  const copyUserId = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id)
      setCopiedId(true)
      toast.success('Account ID copied to clipboard!')
      setTimeout(() => setCopiedId(false), 2000)
    }
  }

  const handleSaveDetails = async (e) => {
    e.preventDefault()
    if (!user) return
    setSavingDetails(true)
    try {
      // 1. Update Supabase public.profiles
      const { error: profileErr } = await supabase
        .from('profiles')
        .update({ full_name: displayName.trim(), updated_at: new Date().toISOString() })
        .eq('id', user.id)

      if (profileErr) throw profileErr

      // 2. Update Supabase Auth user metadata
      const { error: authErr } = await supabase.auth.updateUser({
        data: { full_name: displayName.trim() },
      })
      if (authErr) throw authErr

      await refreshProfile()
      toast.success('Profile details updated successfully!')
    } catch (err) {
      console.error('Error updating profile details:', err)
      toast.error(err.message || 'Failed to update profile details.')
    } finally {
      setSavingDetails(false)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setUpdatingPassword(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) throw error

      toast.success('Password updated successfully!')
      setNewPassword('')
      setConfirmPassword('')
      setShowPasswordSection(false)
    } catch (err) {
      console.error('Password update error:', err)
      toast.error(err.message || 'Failed to update password.')
    } finally {
      setUpdatingPassword(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
      toast.success('Signed out successfully.')
    } catch (err) {
      console.error('Error signing out:', err)
      toast.error('Error signing out.')
      setSigningOut(false)
    }
  }

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A'
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return isoString
    }
  }

  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Profile Settings</h1>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
              <SettingsIcon className="w-3 h-3" />
              <span>Account & Security</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage your login account information, authentication security, automation preferences, and session controls.
          </p>
        </div>
      </div>

      {/* 1. LOGIN & AUTHENTICATION DETAILS */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Profile Login & Account Information</h3>
          </div>
          <span className="text-xs font-mono text-slate-500">Supabase Auth</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Email */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>Login Email</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                Verified
              </span>
            </div>
            <p className="text-sm font-semibold text-white break-all">{user?.email || 'N/A'}</p>
          </div>

          {/* Authentication Provider */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-violet-400" />
              <span>Sign-In Method</span>
            </span>
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-sm font-semibold text-white capitalize">{authProvider}</span>
              {isGoogleUser && (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Google OAuth
                </span>
              )}
            </div>
          </div>

          {/* User Account ID */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                <span>Account ID (UUID)</span>
              </span>
              <button
                onClick={copyUserId}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-xs font-mono text-slate-300 truncate">{user?.id || 'N/A'}</p>
          </div>

          {/* Timestamps */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Account Timestamps</span>
            </span>
            <div className="text-xs text-slate-300 space-y-0.5 pt-0.5 font-mono">
              <p>Created: {formatDate(user?.created_at)}</p>
              <p className="text-slate-500">Last sign in: {formatDate(user?.last_sign_in_at)}</p>
            </div>
          </div>
        </div>

        {/* Password Management for Email Users */}
        {!isGoogleUser && (
          <div className="pt-2">
            {!showPasswordSection ? (
              <button
                onClick={() => setShowPasswordSection(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Change account password</span>
              </button>
            ) : (
              <form
                onSubmit={handleUpdatePassword}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 max-w-md"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Update Password</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowPasswordSection(false)}
                    className="text-[11px] text-slate-500 hover:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {updatingPassword ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Save Password</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* 2. BASIC PROFILE & PREFERENCES SETTINGS */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Basic Account Profile & Preferences</h3>
          </div>
        </div>

        {/* Display Name Form */}
        <form onSubmit={handleSaveDetails} className="space-y-3 max-w-md">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Account Display Name</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter display name"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                disabled={savingDetails}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {savingDetails ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Update</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Shown in your workspace header and dashboard greeting.
            </p>
          </div>
        </form>

        {/* Automation & Notification Toggles */}
        <div className="space-y-3 pt-3 border-t border-slate-800/60">
          <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Job Application Preferences</span>
          </h4>

          <div className="divide-y divide-slate-800/60">
            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-white">Auto-tailor resume bullets</p>
                <p className="text-[11px] text-slate-500">
                  Allow AI agent to align resume achievements with job description requirements.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoTailor}
                onChange={(e) => setAutoTailor(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-800 cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-white">Application confirmation notifications</p>
                <p className="text-[11px] text-slate-500">
                  Receive in-app alerts whenever an application is automatically submitted.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-800 cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-white">Weekly job matches summary</p>
                <p className="text-[11px] text-slate-500">
                  Receive curated match lists directly in your inbox every Monday.
                </p>
              </div>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-800 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. SIGN OUT POINT (AT THE BOTTOM, READY FOR USER INSTRUCTION) */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-rose-950/20 border border-slate-800/80 hover:border-rose-500/30 backdrop-blur-xl transition-all space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Session & Sign Out</span>
            </h3>
            <p className="text-xs text-slate-400 max-w-xl">
              End your active session securely. You will be redirected to the sign-in page and will need your credentials to log back in.
            </p>
          </div>

          {!showSignOutConfirm ? (
            <button
              onClick={() => setShowSignOutConfirm(true)}
              className="px-4 py-2.5 rounded-xl font-medium text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:border-rose-500/50 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setShowSignOutConfirm(false)}
                className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-rose-600/20"
              >
                {signingOut ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                <span>Confirm Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
