import React, { useState } from 'react'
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
  PanelLeftOpen,
} from 'lucide-react'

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

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-slate-800/80 bg-slate-950 text-slate-100 transition-all duration-300 select-none z-40"
    >
      {/* ======================================================== */}
      {/* 1. TOP HEADER: LOGO & APP NAME: AppliBot                 */}
      {/* ======================================================== */}
      <SidebarHeader className="border-b border-slate-800/60 p-3 flex flex-row items-center justify-between">
        <Link
          to="/dashboard"
          onClick={handleLinkClick}
          className="flex items-center gap-3 overflow-hidden group focus:outline-none min-w-0"
        >
          {/* Logo */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 shrink-0 transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="w-5 h-5" />
          </div>

          {/* App Name: AppliBot */}
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 transition-opacity duration-200">
              <span className="font-bold text-white text-base tracking-tight truncate leading-none">
                AppliBot
              </span>
              <span className="text-[10px] text-indigo-400 font-medium tracking-wide mt-1 truncate">
                AI Job Application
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
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </SidebarHeader>

      {/* ======================================================== */}
      {/* 2. NAVIGATION OPTIONS                                    */}
      {/* ======================================================== */}
      <SidebarContent className="px-2 py-4 space-y-2 overflow-y-auto overflow-x-hidden">
        
        {/* OPTION 1: Home Page */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard"
                end
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isHomeActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <Home
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isHomeActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Home Page</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Home Page
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 2: Profile */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/profile"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isProfileActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <User
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isProfileActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Profile</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Profile
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 3: Jobs */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/jobs"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isJobsActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <Briefcase
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Jobs</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Jobs
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 4: Resume */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/resume"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isResumeActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <FileText
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isResumeActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Resume</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Resume
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 5: Application Status (applied/saved jobs) */}
        <div className="space-y-1 pt-1">
          {!isCollapsed ? (
            <div className="space-y-1">
              {/* Header link */}
              <div className="flex items-center justify-between px-3 py-1.5 rounded-lg hover:bg-slate-900/50">
                <Link
                  to="/dashboard/applications"
                  onClick={handleLinkClick}
                  className={`flex items-center gap-2.5 text-xs font-medium transition-colors ${
                    isApplicationsActive ? 'text-indigo-400' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <FolderKanban className="w-4 h-4 text-slate-400" />
                  <span className="truncate">Application Status</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setAppStatusExpanded(!appStatusExpanded)}
                  className="text-slate-500 hover:text-slate-300 p-0.5 rounded cursor-pointer"
                  title="Toggle applied/saved list"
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
                <div className="space-y-1 pl-4 border-l border-slate-800/80 ml-4 my-1">
                  {/* Saved Jobs */}
                  <NavLink
                    to="/dashboard/applications/saved"
                    onClick={handleLinkClick}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                      isSavedActive
                        ? 'bg-indigo-600/15 text-indigo-300 font-medium'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5 shrink-0" />
                    <span>Saved Jobs</span>
                  </NavLink>

                  {/* Applied Jobs */}
                  <NavLink
                    to="/dashboard/applications/applied"
                    onClick={handleLinkClick}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                      isAppliedActive
                        ? 'bg-indigo-600/15 text-indigo-300 font-medium'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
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
                      isApplicationsActive
                        ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                    }`}
                  >
                    <FolderKanban className="w-4 h-4" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                  Application Status (Applied / Saved Jobs)
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/dashboard/applications/saved"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-center size-8 mx-auto rounded-lg text-xs transition-all ${
                      isSavedActive
                        ? 'bg-indigo-600/15 text-indigo-400'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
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
                        ? 'bg-indigo-600/15 text-indigo-400'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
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
      <SidebarFooter className="border-t border-slate-800/60 p-3 space-y-3">
        
        {/* A PROPER CREDITS DISPLAY SECTION */}
        {!isCollapsed ? (
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800/90 relative overflow-hidden group">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                <span>AI Credits</span>
              </div>
              <span className="text-[11px] font-mono font-medium text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                180 / 300
              </span>
            </div>

            {/* Visual Progress Bar (180 / 300 = 60%) */}
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                style={{ width: '60%' }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>180 credits remaining</span>
              <Link
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className="text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-0.5 transition-colors"
              >
                <span>Upgrade</span>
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
                className="flex items-center justify-center size-10 mx-auto rounded-xl bg-slate-900/90 border border-slate-800 text-amber-400 hover:border-amber-400/40 transition-colors"
              >
                <Zap className="w-4 h-4 fill-amber-400/20" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
              Credits: 180 / 300 remaining (Click for Billing)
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
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isBillingActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CreditCard
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isBillingActive ? 'text-indigo-400' : 'group-hover:scale-110'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">Billing / Credits</span>}
                </div>
                {!isCollapsed && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-800/80 text-slate-400 group-hover:text-slate-300">
                    Plan
                  </span>
                )}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Billing / Credits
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isSettingsActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <Settings
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isSettingsActive ? 'text-indigo-400' : 'group-hover:scale-110'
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
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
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
          className={`pt-2 border-t border-slate-800/60 flex items-center ${
            isCollapsed ? 'flex-col gap-2 justify-center' : 'justify-between gap-2'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={displayName}
                className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0 border border-indigo-500/20">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-slate-200 truncate leading-none">
                  {displayName}
                </span>
                <span className="text-[10px] text-slate-500 truncate mt-1">
                  {user?.email || 'Logged in'}
                </span>
              </div>
            )}
          </div>

          {!isCollapsed ? (
            <button
              type="button"
              onClick={() => signOut()}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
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
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-slate-900 border-slate-800 text-xs text-white">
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
