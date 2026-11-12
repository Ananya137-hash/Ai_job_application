import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Target,
  Layers,
  Search,
} from 'lucide-react'
import ThemeToggle from '../components/ui/ThemeToggle'
import { toast } from 'sonner'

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
    <div className="min-h-screen w-full bg-[#F8F7FF] dark:bg-[#0F0D1A] text-[#1F2937] dark:text-[#F8F7FF] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden selection:bg-[#7C3AED]/20 selection:text-[#7C3AED] transition-colors duration-200">
      {/* Top Floating Theme Switcher */}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      {/* Soft Lavender Ambient Lighting */}
      <div className="fixed top-[-10%] left-1/4 w-[520px] h-[300px] bg-[#7C3AED]/[0.08] dark:bg-[#8B5CF6]/[0.15] rounded-full blur-[130px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-1/4 w-[420px] h-[300px] bg-[#EC4899]/[0.06] dark:bg-[#A855F7]/[0.1] rounded-full blur-[130px] pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Column: Brand Showcase (Visible on Large screens) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl shadow-violet-900/10 dark:shadow-black/50 relative overflow-hidden">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white shadow-md shadow-violet-600/25">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-bold text-[#1F2937] dark:text-white text-lg">AppliBot</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#1F2937] dark:text-white mb-4 leading-tight">
              Organize your career search with{' '}
              <span className="text-[#7C3AED] dark:text-[#A78BFA]">smart tracking</span>.
            </h1>

            <p className="text-[#6B7280] dark:text-[#A19EB8] text-sm leading-relaxed mb-8">
              Seamlessly manage your resume, scan matching jobs across platforms, and track every application status.
            </p>

            {/* Feature Cards */}
            <div className="space-y-3.5">
              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18">
                <div className="w-8 h-8 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-semibold text-[#1F2937] dark:text-white">Curated Platform Discovery</h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Explore live roles from Greenhouse, Indeed, Naukri, and Glassdoor.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18">
                <div className="w-8 h-8 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-semibold text-[#1F2937] dark:text-white">Smart ATS Match Scoring</h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Scores job descriptions against your resume keywords.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18">
                <div className="w-8 h-8 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-semibold text-[#1F2937] dark:text-white">Unified Application Pipeline</h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Real-time status updates from saved to applied stage.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A19EB8]">
            <span>Secure Supabase Authentication</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Ready</span>
          </div>
        </div>

        {/* Right Column: Sign In Card */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl shadow-violet-900/10 dark:shadow-black/50 relative">
            {/* Mobile Header */}
            <div className="lg:hidden flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white font-bold shadow-md shadow-violet-600/25">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-bold text-[#1F2937] dark:text-white text-base">AppliBot</span>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="mb-6">
              <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] mb-3 transition-colors">
                ← Back to Overview
              </Link>
              <h2 className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white">Welcome back</h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                Enter your credentials to access your job applications dashboard.
              </p>
            </div>

            {/* Quick Demo Credentials */}
            <div className="mb-5 p-3 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 flex items-center justify-between gap-3 text-xs">
              <div className="text-[#1F2937] dark:text-[#F8F7FF]">
                <span className="font-semibold text-[#7C3AED] dark:text-[#A78BFA]">Demo User:</span>{' '}
                <code className="font-mono text-[11px]">testuser@example.com</code>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail('testuser@example.com')
                  setPassword('Password123!')
                  setErrorMessage('')
                }}
                className="px-2.5 py-1 rounded-lg bg-[#F3E8FF] hover:bg-[#E9D5FF] dark:bg-[#8B5CF6]/25 dark:hover:bg-[#8B5CF6]/35 text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-semibold transition-colors cursor-pointer"
              >
                Auto Fill
              </button>
            </div>

            {/* Error Notification Banner */}
            {errorMessage && (
              <div role="alert" className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-3 text-rose-600 dark:text-rose-300 text-xs sm:text-sm">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="leading-snug">{errorMessage}</div>
              </div>
            )}

            {/* Success Notice */}
            {successNotice && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-3 text-emerald-600 dark:text-emerald-300 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="leading-snug">{successNotice}</div>
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#F8F7FF] hover:bg-[#F3E8FF]/70 dark:bg-[#131122] dark:hover:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/25 text-[#1F2937] dark:text-[#F8F7FF] text-sm font-medium transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isGoogleLoading ? (
                <div className="w-4 h-4 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" viewBox="0 0 24 24" aria-hidden="true">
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
                <div className="w-full border-t border-[#E9E5F5] dark:border-violet-400/18" />
              </div>
              <span className="relative px-3 bg-white dark:bg-[#181528] text-xs uppercase tracking-wider text-[#6B7280] dark:text-[#A19EB8] font-medium">
                Or sign in with email
              </span>
            </div>

            {/* Form */}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div>
                <label htmlFor="signin-email" className="block text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9CA3AF] dark:text-[#A19EB8]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/25 text-[#1F2937] dark:text-white placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="signin-password" className="block text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => toast.info('Password reset instructions will be sent to your email address.')}
                    className="text-xs text-[#7C3AED] dark:text-[#A78BFA] hover:underline transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9CA3AF] dark:text-[#A19EB8]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/25 text-[#1F2937] dark:text-white placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all duration-200"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#9CA3AF] hover:text-[#1F2937] dark:hover:text-white focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#6B7280] dark:text-[#A19EB8]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#E9E5F5] text-[#7C3AED] focus:ring-[#7C3AED]/40 transition-colors"
                  />
                  <span>Remember me for 30 days</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-violet-600/25 hover:shadow-lg hover:shadow-violet-600/35 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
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
            <p className="text-center text-xs text-[#6B7280] dark:text-[#A19EB8] mt-6">
              Don&apos;t have an account yet?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline underline-offset-4 transition-colors"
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
