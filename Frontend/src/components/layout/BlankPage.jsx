import React from 'react'
import { Sparkles } from 'lucide-react'

export default function BlankPage({
  title,
  subtitle,
  icon: Icon = Sparkles,
  headerActions = null,
  children = null,
}) {
  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300">
      {/* Top Banner / Header without capsule headings */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#0B2545] dark:text-white">{title}</h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] max-w-2xl">{subtitle}</p>
          )}
        </div>

        {headerActions && (
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {headerActions}
          </div>
        )}
      </div>

      {/* Clean, Modern Blank Canvas Container */}
      {children || (
        <div className="min-h-[460px] rounded-2xl bg-white dark:bg-[#13315C] border border-dashed border-[#8DA9C4]/40 dark:border-[#8DA9C4]/25 flex flex-col items-center justify-center p-8 sm:p-12 text-center relative overflow-hidden group shadow-sm">
          {/* Minimalist Icon Box */}
          <div className="w-14 h-14 rounded-xl bg-[#EEF2F7] dark:bg-[#1E3A5F] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 flex items-center justify-center text-[#1D4ED8] dark:text-[#60A5FA] mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
            <Icon className="w-7 h-7" />
          </div>

          <h3 className="text-base font-semibold text-[#0B2545] dark:text-white">{title} Module</h3>
          <p className="text-xs sm:text-sm text-[#50657B] dark:text-[#8DA9C4] max-w-md mt-2 leading-relaxed">
            This module is ready for implementation. Content and interactive tools will be added here.
          </p>
        </div>
      )}
    </div>
  )
}
