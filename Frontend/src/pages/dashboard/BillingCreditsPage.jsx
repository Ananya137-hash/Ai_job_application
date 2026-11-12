import { Link } from 'react-router-dom'
import {
  Zap,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  CreditCard,
} from 'lucide-react'

export default function BillingCreditsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E5F5] dark:border-violet-400/15 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-white tracking-tight">
            Billing &amp; Plan
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
            Monitor your search and AI auto-apply credit usage and platform safety limits.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/20 text-xs font-semibold self-start sm:self-auto">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Free Forever Tier</span>
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Credits Usage Card */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 violet-card-shadow space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center">
                <Zap className="w-5 h-5 text-[#F59E0B]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                  Search &amp; Auto-Apply Credits
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">
                  Monthly MVP allocation across job discovery &amp; AI submissions
                </p>
              </div>
            </div>

            <span className="text-sm font-mono font-bold text-[#7C3AED] dark:text-[#C4B5FD] bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 px-3 py-1 rounded-xl">
              180 / 300
            </span>
          </div>

          <div className="space-y-2">
            <div className="w-full h-3 rounded-full bg-[#F3F0FF] dark:bg-[#241F3D] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] transition-all duration-500"
                style={{ width: '60%' }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A19EB8]">
              <span>180 credits remaining</span>
              <span>120 used this cycle</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
              <div className="text-xs font-semibold text-[#1F2937] dark:text-white">Job Syncing</div>
              <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-1">
                6-hour smart cache keeps searches fast without extra credit burn.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
              <div className="text-xs font-semibold text-[#1F2937] dark:text-white">Manual Apply</div>
              <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-1">
                Unlimited direct job portal applications with zero credit cost.
              </p>
            </div>
          </div>
        </div>

        {/* Plan Overview Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 violet-card-shadow flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                  Current Plan
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">MVP Free Access</p>
              </div>
            </div>

            <ul className="space-y-2.5 text-xs text-[#1F2937] dark:text-[#F8F7FF]">
              {[
                'Multi-platform job discovery (4 boards)',
                'Gemini AI resume parsing & profile scoring',
                'Dual Apply (Manual + Browserbase AI Agent)',
                'Real-time Application Status tracking',
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            to="/dashboard/jobs"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs font-semibold shadow-md shadow-violet-600/20 transition-all"
          >
            <span>Explore Matching Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Rate Limit Safety Info */}
      <div className="rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-5 sm:p-6 violet-card-shadow flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5" />
        </div>
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[#1F2937] dark:text-white">
              3 / Hour AI Auto-Apply Safety Cap
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
              <ShieldCheck className="w-3 h-3" />
              Account Protection
            </span>
          </div>
          <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] leading-relaxed">
            To protect candidate accounts against anti-bot triggers on Greenhouse, Indeed, Naukri, and Glassdoor, automated AI applications are paced at up to 3 submissions per hour and executed serially per user.
          </p>
        </div>
      </div>
    </div>
  )
}
