import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSidebar } from '../ui/sidebar'
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
} from '../ui/sidebar'
import { Tooltip, TooltipTrigger, TooltipContent } from '../ui/tooltip'
import {
  Sparkles,
  Home,
  User,
  Briefcase,
  FileText,
  FolderKanban,
  Bookmark,
  Send,
  CreditCard,
  Settings,
  LogOut,
  Zap,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
} from 'lucide-react'

const ACTIVE_LINK_CLASS =
  'bg-[#F3E8FF] dark:bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/20 dark:border-[#8B5CF6]/25 shadow-xs font-semibold'
const INACTIVE_LINK_CLASS =
  'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]/70 border border-transparent'

export default function AppSidebar() {
  const { user, profile, signOut } = useAuth()
  const { state, toggleSidebar, isMobile, setOpenMobile } = useSidebar()
  const location = useLocation()

  const isCollapsed = state === 'collapsed'
  const [appStatusExpanded, setAppStatusExpanded] = useState(true)

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  const userAvatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  // Active route helpers
  const isHomeActive = location.pathname === '/dashboard' || location.pathname === '/dashboard/'
  const isProfileActive = location.pathname.startsWith('/dashboard/profile')
  const isJobsActive = location.pathname.startsWith('/dashboard/jobs')
  const isResumeActive = location.pathname.startsWith('/dashboard/resume')
  const isApplicationsActive = location.pathname.startsWith('/dashboard/applications')
  const isSavedActive = location.pathname === '/dashboard/applications/saved'
  const isAppliedActive = location.pathname === '/dashboard/applications/applied'
  const isBillingActive = location.pathname.startsWith('/dashboard/billing')
  const isSettingsActive = location.pathname.startsWith('/dashboard/settings')

  const primaryItems = [
    { to: '/dashboard', end: true, label: 'Home Page', icon: Home, active: isHomeActive },
    { to: '/dashboard/profile', label: 'Profile', icon: User, active: isProfileActive },
    { to: '/dashboard/jobs', label: 'Jobs', icon: Briefcase, active: isJobsActive },
    { to: '/dashboard/resume', label: 'Resume', icon: FileText, active: isResumeActive },
  ]

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-[#E9E5F5] dark:border-violet-400/15 bg-white dark:bg-[#131122] text-[#1F2937] dark:text-[#F8F7FF] transition-colors duration-200 select-none z-40"
    >
      {/* ======================================================== */}
      {/* 1. TOP HEADER: LOGO & APP NAME: AppliBot                 */}
      {/* ======================================================== */}
      <SidebarHeader className="border-b border-[#E9E5F5] dark:border-violet-400/15 p-3.5 flex flex-row items-center justify-between">
        <Link
          to="/dashboard"
          onClick={handleLinkClick}
          className="flex items-center gap-3 overflow-hidden group focus:outline-none min-w-0"
        >
          {/* Logo */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white shadow-md shadow-violet-600/25 shrink-0 transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="w-5 h-5" />
          </div>

          {/* App Name: AppliBot */}
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 transition-opacity duration-200">
              <span className="font-bold text-[#1F2937] dark:text-white text-base tracking-tight truncate leading-none">
                AppliBot
              </span>
              <span className="text-[10px] text-[#7C3AED] dark:text-[#A78BFA] font-medium tracking-wide mt-1 truncate">
                AI Job Search & Tracker
              </span>
            </div>
          )}
        </Link>

        {/* Sidebar Collapse Toggle Button */}
        {!isCollapsed && !isMobile && (
          <button
            type="button"
            onClick={toggleSidebar}
            title="Collapse Sidebar"
            aria-label="Collapse Sidebar"
            className="p-1.5 rounded-lg text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </SidebarHeader>

      {/* ======================================================== */}
      {/* 2. NAVIGATION OPTIONS                                    */}
      {/* ======================================================== */}
      <SidebarContent className="px-2.5 py-4 space-y-1.5 overflow-y-auto overflow-x-hidden">
        {primaryItems.map((item) => {
          const Icon = item.icon
          const linkContent = (
            <NavLink
              to={item.to}
              end={item.end}
              onClick={handleLinkClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                item.active ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
              } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  item.active ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : 'group-hover:scale-110'
                }`}
              />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          )

          if (isCollapsed) {
            return (
              <Tooltip key={item.to}>
                <TooltipTrigger asChild>
                  <div>{linkContent}</div>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            )
          }

          return <div key={item.to}>{linkContent}</div>
        })}

        {/* OPTION 5: Application Status (applied/saved jobs) */}
        <div className="space-y-1 pt-1">
          {!isCollapsed ? (
            <div className="space-y-1">
              {/* Header link */}
              <div
                className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all ${
                  isApplicationsActive && !isSavedActive && !isAppliedActive
                    ? ACTIVE_LINK_CLASS
                    : 'hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]/70 border border-transparent'
                }`}
              >
                <Link
                  to="/dashboard/applications"
                  onClick={handleLinkClick}
                  className={`flex items-center gap-3 text-xs font-medium transition-colors min-w-0 ${
                    isApplicationsActive
                      ? 'text-[#7C3AED] dark:text-[#C4B5FD] font-semibold'
                      : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  <FolderKanban
                    className={`w-4 h-4 shrink-0 ${
                      isApplicationsActive ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : ''
                    }`}
                  />
                  <span className="truncate">Application Status</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setAppStatusExpanded(!appStatusExpanded)}
                  className="text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white p-0.5 rounded cursor-pointer"
                  title="Toggle applied/saved list"
                  aria-expanded={appStatusExpanded}
                  aria-label="Toggle saved and applied sub-links"
                >
                  {appStatusExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Sub-items: Saved Jobs & Applied Jobs */}
              {appStatusExpanded && (
                <div className="space-y-1 pl-3.5 border-l-2 border-[#E9E5F5] dark:border-violet-500/25 ml-4 my-1">
                  {/* Saved Jobs */}
                  <NavLink
                    to="/dashboard/applications/saved"
                    onClick={handleLinkClick}
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                      isSavedActive
                        ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] font-semibold'
                        : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]/60'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5 shrink-0" />
                    <span>Saved Jobs</span>
                  </NavLink>

                  {/* Applied Jobs */}
                  <NavLink
                    to="/dashboard/applications/applied"
                    onClick={handleLinkClick}
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                      isAppliedActive
                        ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] font-semibold'
                        : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]/60'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>Applied Jobs</span>
                  </NavLink>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/dashboard/applications"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-center size-10 mx-auto rounded-xl text-xs font-medium transition-all ${
                      isApplicationsActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                    }`}
                  >
                    <FolderKanban className="w-4 h-4" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
                  Application Status
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/dashboard/applications/saved"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-center size-8 mx-auto rounded-lg text-xs transition-all ${
                      isSavedActive
                        ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD]'
                        : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
                  Saved Jobs
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/dashboard/applications/applied"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-center size-8 mx-auto rounded-lg text-xs transition-all ${
                      isAppliedActive
                        ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD]'
                        : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
                  Applied Jobs
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      </SidebarContent>

      {/* ======================================================== */}
      {/* 3. FOOTER SECTION                                        */}
      {/* ======================================================== */}
      <SidebarFooter className="border-t border-[#E9E5F5] dark:border-violet-400/15 p-3 space-y-2.5">
        {/* CREDITS DISPLAY SECTION */}
        {!isCollapsed ? (
          <div className="p-3 rounded-2xl bg-[#F8F7FF] dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F2937] dark:text-white">
                <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Search Credits</span>
              </div>
              <span className="text-[11px] font-mono font-semibold text-[#7C3AED] dark:text-[#C4B5FD] bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 px-2 py-0.5 rounded-md">
                180 / 300
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-[#E9E5F5] dark:bg-[#241F3D] overflow-hidden mb-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] transition-all duration-500"
                style={{ width: '60%' }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#6B7280] dark:text-[#A19EB8]">
              <span>180 remaining</span>
              <Link
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className="text-[#7C3AED] dark:text-[#A78BFA] hover:underline font-medium inline-flex items-center gap-0.5"
              >
                <span>Manage</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className="flex items-center justify-center size-10 mx-auto rounded-xl bg-[#F3E8FF] dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 text-[#F59E0B] transition-colors"
              >
                <Zap className="w-4 h-4" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
              Credits: 180 / 300 remaining
            </TooltipContent>
          </Tooltip>
        )}

        {/* BILLING / CREDITS OPTION */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isBillingActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CreditCard
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isBillingActive ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : 'group-hover:scale-110'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">Billing & Plan</span>}
                </div>
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
                    Billing & Plan
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* PROFILE SETTINGS OPTION */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/settings"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isSettingsActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <Settings
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isSettingsActive ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Profile Settings</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-[#181528] text-white border border-violet-400/25 text-xs">
                    Profile Settings
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* USER PROFILE INFO & SIGN OUT */}
        <div
          className={`pt-2 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center ${
            isCollapsed ? 'flex-col gap-2 justify-center' : 'justify-between gap-2'
          }`}
        >
          <Link
            to="/dashboard/settings"
            onClick={handleLinkClick}
            title="Open Profile Settings"
            className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity group cursor-pointer"
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover border border-[#E9E5F5] dark:border-violet-400/30 shrink-0 group-hover:border-[#7C3AED]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            {!isCollapsed && (
              <div className="flex flex-col min-w-0 text-left">
                <span className="text-xs font-semibold text-[#1F2937] dark:text-white truncate leading-none group-hover:text-[#7C3AED] dark:group-hover:text-[#C4B5FD] transition-colors">
                  {displayName}
                </span>
                <span className="text-[10px] text-[#6B7280] dark:text-[#A19EB8] truncate mt-1">
                  {user?.email || 'Logged in'}
                </span>
              </div>
            )}
          </Link>

          {!isCollapsed ? (
            <button
              type="button"
              onClick={() => signOut()}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-lg text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => signOut()}
                  aria-label="Sign out"
                  className="p-1.5 rounded-lg text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-[#181528] border border-violet-400/25 text-xs text-white">
                Sign out
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
