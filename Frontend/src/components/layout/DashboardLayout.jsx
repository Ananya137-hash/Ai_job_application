import React from 'react'
import { Outlet } from 'react-router-dom'
import { SidebarProvider, SidebarInset } from '../ui/sidebar'
import { TooltipProvider } from '../ui/tooltip'
import AppSidebar from './AppSidebar'
import DashboardHeader from './DashboardHeader'

// Helper function to read the sidebar state cookie
function getSidebarCookie() {
  if (typeof document === 'undefined') return true
  const match = document.cookie.match(/(^|;\s*)sidebar_state=([^;]+)/)
  return match ? match[2] === 'true' : true
}

export default function DashboardLayout({ children }) {
  const defaultOpen = getSidebarCookie()

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={{
        '--sidebar-width': '16.5rem',
        '--sidebar-width-icon': '4.5rem',
      }}
      className="bg-slate-950 text-slate-100 min-h-screen"
    >
      <TooltipProvider delay={100}>
        <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex relative selection:bg-indigo-500/30 selection:text-indigo-200">
          {/* Ambient Background Glow */}
          <div className="fixed top-[-5%] left-1/4 w-[600px] h-[300px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none z-0" />
          <div className="fixed top-[20%] right-[-5%] w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none z-0" />

          {/* Collapsible Sidebar (Supports icon-only collapsed and expanded states) */}
          <AppSidebar />

          {/* Main Inset with Header and Page Canvas */}
          <SidebarInset className="bg-transparent flex-1 flex flex-col min-w-0 relative z-10 overflow-x-hidden">
            <DashboardHeader />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children || <Outlet />}
            </main>
          </SidebarInset>
        </div>
      </TooltipProvider>
    </SidebarProvider>
  )
}
