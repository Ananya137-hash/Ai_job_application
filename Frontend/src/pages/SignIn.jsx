import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, AlertCircle, CheckCircle2, Target, Layers, Search } from 'lucide-react'
import ThemeToggle from '../components/ui/ThemeToggle'

export default function SignIn() {
  const { signInWithEmail, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Where to redirect after successful login
  const from = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successNotice, setSuccessNotice] = useState('')

  const handleEmailSignIn = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessNotice('')

    if (!email || !password) {
      setErrorMessage('Please provide both your email and password.')
      return
    }

    try {
      setIsLoading(true)
      await signInWithEmail(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      console.error('Sign in error:', err)
      if (err.message?.includes('Invalid login credentials')) {
        setErrorMessage('Invalid email or password. Please verify your credentials or sign up.')
      } else if (err.message?.includes('Email not confirmed')) {
        setErrorMessage('Please verify your email address before signing in. Check your inbox.')
      } else {
        setErrorMessage(err.message || 'Failed to sign in. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setErrorMessage('')
    try {
      setIsGoogleLoading(true)
      await signInWithGoogle()
    } catch (err) {
      console.error('Google sign in error:', err)
      if (err.message?.includes('provider is not enabled') || err.message?.includes('Unsupported provider')) {
        setErrorMessage('Google OAuth is not enabled in your Supabase dashboard yet. Please enable it under Authentication > Providers > Google, or use Email/Password below.')
      } else {
        setErrorMessage(err.message || 'Could not initiate Google sign in. Please try again.')
      }
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#F7F9FC] dark:bg-[#0B2545] text-[#0B2545] dark:text-[#F7F9FC] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden selection:bg-[#1D4ED8]/20 selection:text-[#1D4ED8] transition-colors duration-200">
      
      {/* Top Floating Theme Switcher */}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      {/* Decorative Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8da9c412_1px,transparent_1px),linear-gradient(to_bottom,#8da9c412_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">

        {/* Left Column: Brand Showcase (Visible on Large screens) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-xl relative overflow-hidden">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] flex items-center justify-center text-white shadow-md shadow-[#1D4ED8]/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-bold text-[#0B2545] dark:text-white text-lg">AppliBot</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#0B2545] dark:text-white mb-4 leading-tight">
              Organize your career search with <span className="text-[#1D4ED8] dark:text-[#60A5FA]">smart tracking</span>.
            </h1>

            <p className="text-[#50657B] dark:text-[#8DA9C4] text-sm leading-relaxed mb-8">
              Seamlessly manage your resume, scan matching jobs across platforms, and track every application status.
            </p>

            {/* Feature Cards (No capsule tags) */}
            <div className="space-y-3.5">
              <div className="flex items-start gap-3.5 p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
                <div className="w-8 h-8 rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#0B2545] dark:text-white">Curated Platform Discovery</h4>
                  <p className="text-xs text-[#50657B] dark:text-[#8DA9C4]">Explore live roles from Greenhouse, Lever, and Indeed.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
                <div className="w-8 h-8 rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#0B2545] dark:text-white">Smart ATS Match Scoring</h4>
                  <p className="text-xs text-[#50657B] dark:text-[#8DA9C4]">Scores job descriptions against your resume keywords.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
                <div className="w-8 h-8 rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#0B2545] dark:text-white">Unified Kanban Pipeline</h4>
                  <p className="text-xs text-[#50657B] dark:text-[#8DA9C4]">Real-time status updates from saved to interview stage.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#8DA9C4]/20 flex items-center justify-between text-xs text-[#50657B] dark:text-[#8DA9C4]">
            <span>Secure Supabase Authentication</span>
            <span className="text-emerald-500 font-medium">Ready</span>
          </div>
        </div>

        {/* Right Column: Sign In Card */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-xl relative">

            {/* Mobile Header */}
            <div className="lg:hidden flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] flex items-center justify-center text-white font-bold shadow-md shadow-[#1D4ED8]/30">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-bold text-[#0B2545] dark:text-white text-base">AppliBot</span>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-[#50657B] dark:text-[#8DA9C4] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] mb-3 transition-colors">
                ← Back to Overview
              </Link>
              <h2 className="text-2xl font-bold tracking-tight text-[#0B2545] dark:text-white">Welcome back</h2>
              <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] mt-1">
                Enter your credentials to access your job applications dashboard.
              </p>
            </div>

            {/* Quick Demo Credentials */}
            <div className="mb-5 p-3 rounded-xl bg-[#EEF2F7] dark:bg-[#0E2749] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 flex items-center justify-between gap-3 text-xs">
              <div className="text-[#0B2545] dark:text-[#CBD5E1]">
                <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">Demo User:</span>{' '}
                <code className="font-mono text-[11px]">testuser@example.com</code>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail('testuser@example.com')
                  setPassword('Password123!')
                  setErrorMessage('')
                }}
                className="px-2.5 py-1 rounded-lg bg-[#1D4ED8]/10 hover:bg-[#1D4ED8]/20 dark:bg-[#1D4ED8]/30 text-[#1D4ED8] dark:text-[#60A5FA] text-xs font-medium transition-colors cursor-pointer"
              >
                Auto Fill
              </button>
            </div>

            {/* Error Notification Banner */}
            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3 text-rose-600 dark:text-rose-300 text-xs sm:text-sm">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="leading-snug">{errorMessage}</div>
              </div>
            )}

            {/* Success Notice */}
            {successNotice && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3 text-emerald-600 dark:text-emerald-300 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="leading-snug">{successNotice}</div>
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#EEF2F7] hover:bg-[#E0EBF7] dark:bg-[#0E2749] dark:hover:bg-[#18365E] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 text-[#0B2545] dark:text-[#F7F9FC] text-sm font-medium transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isGoogleLoading ? (
                <div className="w-4 h-4 border-2 border-[#1D4ED8] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            {/* Separator */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20" />
              </div>
              <span className="relative px-3 bg-white dark:bg-[#13315C] text-xs uppercase tracking-wider text-[#50657B] dark:text-[#8DA9C4] font-medium">
                Or sign in with email
              </span>
            </div>

            {/* Form */}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#0B2545] dark:text-[#CBD5E1] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8DA9C4]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 text-[#0B2545] dark:text-white placeholder-[#8DA9C4] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/50 focus:border-[#1D4ED8] transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#0B2545] dark:text-[#CBD5E1]">
                    Password
                  </label>
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault()
                      alert('Password reset instructions will be sent to your email address.')
                    }}
                    className="text-xs text-[#1D4ED8] dark:text-[#60A5FA] hover:underline transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8DA9C4]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 text-[#0B2545] dark:text-white placeholder-[#8DA9C4] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/50 focus:border-[#1D4ED8] transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#8DA9C4] hover:text-[#0B2545] dark:hover:text-white focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#50657B] dark:text-[#8DA9C4]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#8DA9C4]/40 text-[#1D4ED8] focus:ring-[#1D4ED8]/40 transition-colors"
                  />
                  <span>Remember me for 30 days</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-[#1D4ED8]/25 hover:shadow-lg hover:shadow-[#1D4ED8]/35 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Footer switcher */}
            <p className="text-center text-xs text-[#50657B] dark:text-[#8DA9C4] mt-6">
              Don't have an account yet?{' '}
              <Link
                to="/signup"
                className="font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline underline-offset-4 transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
