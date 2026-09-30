import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from 'sonner'
import { ProtectedRoute, PublicOnlyRoute } from './middleware/authMiddleware'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import AuthCallback from './pages/AuthCallback'
import LandingPage from './pages/LandingPage'

// Layout & Dashboard Pages
import DashboardLayout from './components/layout/DashboardLayout'
import Overview from './pages/dashboard/Overview'
import Jobs from './pages/dashboard/Jobs'
import Resume from './pages/dashboard/Resume'
import Profile from './pages/dashboard/Profile'
import Applications from './pages/dashboard/Applications'
import SavedJobs from './pages/dashboard/SavedJobs'
import AppliedJobs from './pages/dashboard/AppliedJobs'
import Billing from './pages/dashboard/Billing'
import Settings from './pages/dashboard/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors theme="dark" closeButton />
        <Routes>
          {/* Public Authentication Routes (Guarded so logged-in users bypass them) */}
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

          {/* Protected Dashboard Routes (Guarded by Route Middleware + Collapsible Sidebar Layout) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Simplified Dashboard Home */}
            <Route index element={<Overview />} />

            {/* Main Navigation Routes */}
            <Route path="jobs" element={<Jobs />} />
            <Route path="resume" element={<Resume />} />
            <Route path="profile" element={<Profile />} />

            {/* Application Status (Saved Jobs & Applied Jobs) */}
            <Route path="applications" element={<Applications />} />
            <Route path="applications/saved" element={<SavedJobs />} />
            <Route path="applications/applied" element={<AppliedJobs />} />

            {/* Footer Options */}
            <Route path="billing" element={<Billing />} />
            <Route path="settings" element={<Settings />} />

            {/* Catch-all within dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* Convenient direct aliases */}
          <Route path="/jobs" element={<Navigate to="/dashboard/jobs" replace />} />
          <Route path="/resume" element={<Navigate to="/dashboard/resume" replace />} />
          <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
          <Route path="/applications" element={<Navigate to="/dashboard/applications/saved" replace />} />
          <Route path="/billing" element={<Navigate to="/dashboard/billing" replace />} />

          {/* Default entry point: Root showcases the portal features & landing experience */}
          <Route path="/" element={<LandingPage />} />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
