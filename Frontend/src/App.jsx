import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { Toaster } from 'sonner'
import { ProtectedRoute, PublicOnlyRoute } from './middleware/authMiddleware'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import AuthCallback from './pages/AuthCallback'
import LandingPage from './pages/LandingPage'

// Dashboard Layout & Blank Sub-pages
import DashboardLayout from './components/layout/DashboardLayout'
import HomePage from './pages/dashboard/HomePage'
import ProfilePage from './pages/dashboard/ProfilePage'
import JobsPage from './pages/dashboard/JobsPage'
import ResumePage from './pages/dashboard/ResumePage'
import ApplicationStatusPage from './pages/dashboard/ApplicationStatusPage'
import SavedJobsPage from './pages/dashboard/SavedJobsPage'
import AppliedJobsPage from './pages/dashboard/AppliedJobsPage'
import BillingCreditsPage from './pages/dashboard/BillingCreditsPage'
import ProfileSettingsPage from './pages/dashboard/ProfileSettingsPage'

function ThemedToaster() {
  const { theme } = useTheme()
  return (
    <Toaster
      position="top-right"
      richColors
      theme={theme}
      closeButton
      toastOptions={{
        className: 'font-sans text-xs sm:text-sm rounded-xl shadow-md border border-[#8DA9C4]/20',
      }}
    />
  )
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <BrowserRouter>
        <AuthProvider>
          <ThemedToaster />
          <Analytics />
          <Routes>
            {/* Public Authentication Routes */}
            <Route
              path="/signin"
              element={
                <PublicOnlyRoute>
                  <SignIn />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicOnlyRoute>
                  <SignUp />
                </PublicOnlyRoute>
              }
            />

            {/* Google OAuth Callback Handler */}
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* Protected Dashboard Layout with Collapsible Sidebar & Blank Pages */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* 1. Home Page */}
              <Route index element={<HomePage />} />

              {/* 2. Profile */}
              <Route path="profile" element={<ProfilePage />} />

              {/* 3. Jobs */}
              <Route path="jobs" element={<JobsPage />} />

              {/* 4. Resume */}
              <Route path="resume" element={<ResumePage />} />

              {/* 5. Application Status (applied/saved jobs) */}
              <Route path="applications" element={<ApplicationStatusPage />} />
              <Route path="applications/saved" element={<SavedJobsPage />} />
              <Route path="applications/applied" element={<AppliedJobsPage />} />

              {/* 6. Footer section pages: Billing / Credits & Profile Settings */}
              <Route path="billing" element={<BillingCreditsPage />} />
              <Route path="settings" element={<ProfileSettingsPage />} />
            </Route>

            {/* Direct Top-Level Aliases for Smooth Navigation */}
            <Route path="/home" element={<Navigate to="/dashboard" replace />} />
            <Route path="/jobs" element={<Navigate to="/dashboard/jobs" replace />} />
            <Route path="/resume" element={<Navigate to="/dashboard/resume" replace />} />
            <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
            <Route path="/applications" element={<Navigate to="/dashboard/applications" replace />} />
            <Route path="/billing" element={<Navigate to="/dashboard/billing" replace />} />
            <Route path="/settings" element={<Navigate to="/dashboard/settings" replace />} />

            {/* Public Landing / Hero Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Catch-all Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
