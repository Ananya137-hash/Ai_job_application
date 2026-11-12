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
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E9E5F5] dark:border-violet-400/15">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white">{title}</h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-2xl">{subtitle}</p>
          )}
        </div>

        {headerActions && (
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {headerActions}
          </div>
        )}
      </div>

      {/* Canvas Container */}
      {children || (
        <div className="min-h-[460px] rounded-2xl bg-white dark:bg-[#181528] border border-dashed border-[#E9E5F5] dark:border-violet-400/20 flex flex-col items-center justify-center p-8 sm:p-12 text-center relative overflow-hidden group violet-card-shadow">
          <div className="w-14 h-14 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#A78BFA] mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
            <Icon className="w-7 h-7" />
          </div>

          <h3 className="text-base font-semibold text-[#1F2937] dark:text-white">{title} Module</h3>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-md mt-2 leading-relaxed">
            This module is ready for implementation. Content and interactive tools will be added here.
          </p>
        </div>
      )}
    </div>
  )
}
