import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'

export default function PagePlaceholder({
  title,
  subtitle,
  icon: Icon = Sparkles,
  actionLabel,
  actionLink = '/dashboard',
  features = [],
}) {
  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300">
      {/* Header section without capsule tags */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#0B2545] dark:text-white">{title}</h1>
          {subtitle && <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] max-w-2xl">{subtitle}</p>}
        </div>

        {actionLabel && (
          <div>
            <Link
              to={actionLink}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EEF2F7] hover:bg-[#E0EBF7] dark:bg-[#1E3A5F] dark:hover:bg-[#254A78] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/30 text-xs font-medium text-[#0B2545] dark:text-[#F7F9FC] transition-all duration-200 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#50657B] dark:text-[#8DA9C4]" />
              <span>{actionLabel}</span>
            </Link>
          </div>
        )}
      </div>

      {/* Main Empty State Card */}
      <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="w-14 h-14 rounded-xl bg-[#EEF2F7] dark:bg-[#1E3A5F] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 flex items-center justify-center text-[#1D4ED8] dark:text-[#60A5FA] mb-4 shadow-inner">
          <Icon className="w-7 h-7" />
        </div>

        <h3 className="text-base sm:text-lg font-semibold text-[#0B2545] dark:text-white">{title} Workspace</h3>
        <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] max-w-md mt-1.5 mb-6">
          This module is ready for backend integration. Features and live data feeds will be connected in upcoming updates.
        </p>

        {features.length > 0 && (
          <div className="w-full max-w-md pt-4 border-t border-[#8DA9C4]/20 text-left">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#50657B] dark:text-[#8DA9C4] block mb-2.5">
              Planned Capabilities:
            </span>
            <div className="grid grid-cols-1 gap-2">
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 text-xs text-[#0B2545] dark:text-[#CBD5E1] p-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[#0E2749] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
