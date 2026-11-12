import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Check,
} from 'lucide-react'
import ThemeToggle from '../components/ui/ThemeToggle'

export default function SignUp() {
  const { signUpWithEmail, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successNotice, setSuccessNotice] = useState('')

  const calculateStrength = (pass) => {
    let score = 0
    if (pass.length >= 6) score += 1
    if (pass.length >= 10) score += 1
    if (/[A-Z]/.test(pass)) score += 1
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1
    return score
  }

  const strength = calculateStrength(password)
  const strengthLabels = ['Too weak', 'Weak', 'Good', 'Strong', 'Very Strong']
  const strengthColors = [
    'bg-[#E9E5F5] dark:bg-[#241F3D]',
    'bg-rose-500',
    'bg-amber-500',
    'bg-[#7C3AED]',
    'bg-emerald-500',
  ]

  const handleEmailSignUp = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessNotice('')

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.')
      return
    }

    if (!email || !password) {
      setErrorMessage('Please provide both an email and password.')
      return
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.')
      return
    }

    if (!agreeTerms) {
      setErrorMessage('Please accept the Terms of Service to continue.')
      return
    }

    try {
      setIsLoading(true)
      const data = await signUpWithEmail(email, password, fullName)

      if (data.session) {
        navigate('/dashboard', { replace: true })
      } else {
        setSuccessNotice('Account created successfully! Please check your email for the confirmation link to activate your account.')
      }
    } catch (err) {
      console.error('Sign up error:', err)
      if (err.message?.includes('already registered')) {
        setErrorMessage('This email is already registered. Please sign in instead.')
      } else {
        setErrorMessage(err.message || 'Failed to create account. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setErrorMessage('')
    try {
      setIsGoogleLoading(true)
      await signInWithGoogle()
    } catch (err) {
      console.error('Google sign up error:', err)
      if (err.message?.includes('provider is not enabled') || err.message?.includes('Unsupported provider')) {
        setErrorMessage('Google OAuth is not enabled in your Supabase dashboard yet. Please enable it under Authentication > Providers > Google, or use Email/Password below.')
      } else {
        setErrorMessage(err.message || 'Could not initiate Google signup. Please try again.')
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
        {/* Left Column: Sign Up Form Card */}
        <div className="lg:col-span-7 flex justify-center order-2 lg:order-1">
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
              <h1 className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white">Create an account</h1>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                Start discovering and tracking matching jobs today.
              </p>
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
              onClick={handleGoogleSignUp}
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
              <span>Sign up with Google</span>
            </button>

            {/* Separator */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E9E5F5] dark:border-violet-400/18" />
              </div>
              <span className="relative px-3 bg-white dark:bg-[#181528] text-xs uppercase tracking-wider text-[#6B7280] dark:text-[#A19EB8] font-medium">
                Or sign up with email
              </span>
            </div>

            {/* Form */}
            <form onSubmit={handleEmailSignUp} className="space-y-4">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9CA3AF] dark:text-[#A19EB8]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/25 text-[#1F2937] dark:text-white placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9CA3AF] dark:text-[#A19EB8]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="signup-email"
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
                <label htmlFor="signup-password" className="block text-xs font-medium text-[#1F2937] dark:text-[#F8F7FF] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9CA3AF] dark:text-[#A19EB8]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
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

                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1 h-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`flex-1 rounded-full transition-all duration-300 ${
                            strength >= step ? strengthColors[strength] : 'bg-[#E9E5F5] dark:bg-[#241F3D]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-[#6B7280] dark:text-[#A19EB8]">
                      Strength: <span className="font-medium text-[#1F2937] dark:text-white">{strengthLabels[strength]}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E9E5F5] text-[#7C3AED] focus:ring-[#7C3AED]/40 transition-colors"
                />
                <label htmlFor="agreeTerms" className="text-xs text-[#6B7280] dark:text-[#A19EB8] cursor-pointer">
                  I agree to the <span className="text-[#7C3AED] dark:text-[#A78BFA] font-medium">Terms of Service</span> and{' '}
                  <span className="text-[#7C3AED] dark:text-[#A78BFA] font-medium">Privacy Policy</span>.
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
                    <span>Create Your Free Account</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Footer switcher */}
            <p className="text-center text-xs text-[#6B7280] dark:text-[#A19EB8] mt-6">
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline underline-offset-4 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Right Column: Benefits Showcase */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl shadow-violet-900/10 dark:shadow-black/50 relative overflow-hidden order-1 lg:order-2">
          <div>
            <div className="flex items-center gap-2.5 mb-6 text-[#7C3AED] dark:text-[#A78BFA]">
              <ShieldCheck className="w-5 h-5" />
              <span className="font-bold text-sm">Safe &amp; Verified</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white mb-4">
              Everything you need to organize your job applications.
            </h2>

            <ul className="space-y-4 text-sm text-[#6B7280] dark:text-[#A19EB8]">
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Curated listings from Greenhouse, Indeed, Naukri, and Glassdoor.</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Automated resume parsing and candidate profile storage.</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Row-level database security powered by Supabase.</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Unified status tracking for all your job applications.</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-[#7C3AED] border-2 border-white dark:border-[#181528] flex items-center justify-center text-xs font-bold text-white">AS</div>
              <div className="w-8 h-8 rounded-full bg-[#A855F7] border-2 border-white dark:border-[#181528] flex items-center justify-center text-xs font-bold text-white">SK</div>
              <div className="w-8 h-8 rounded-full bg-[#EC4899] border-2 border-white dark:border-[#181528] flex items-center justify-center text-xs font-bold text-white">AL</div>
            </div>
            <div className="text-xs text-[#6B7280] dark:text-[#A19EB8]">
              <p className="font-semibold text-[#1F2937] dark:text-white">Built for modern candidates</p>
              <p>Take charge of your career search</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
