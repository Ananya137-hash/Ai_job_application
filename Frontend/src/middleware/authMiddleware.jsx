import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

/**
 * Route protection middleware component.
 * Ensures only authenticated users can access child routes.
 * If user is not authenticated, seamlessly redirects to /signin while preserving target URL.
 */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8F7FF] dark:bg-[#0F0D1A] text-[#1F2937] dark:text-[#F8F7FF] transition-colors duration-200">
        <div className="relative flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#7C3AED]/10 dark:bg-[#8B5CF6]/15 border border-[#7C3AED]/20 dark:border-[#8B5CF6]/30 flex items-center justify-center backdrop-blur-xl animate-pulse">
            <Loader2 className="w-8 h-8 text-[#7C3AED] dark:text-[#A78BFA] animate-spin" />
          </div>
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm font-medium text-[#1F2937] dark:text-[#F8F7FF]">Verifying session...</p>
            <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Checking authentication state with Supabase</p>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    // Redirect to sign in page, storing the intended location
    return <Navigate to="/signin" state={{ from: location }} replace />
  }

  return children
}

/**
 * Public-only route middleware.
 * Prevents authenticated users from viewing login/signup screens,
 * redirecting them directly to the dashboard.
 */
export function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F7FF] dark:bg-[#0F0D1A]">
        <Loader2 className="w-8 h-8 text-[#7C3AED] dark:text-[#A78BFA] animate-spin" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

/**
 * Functional middleware utility for imperative guard checks.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function checkAuthMiddleware(session) {
  if (!session || !session.user) {
    return {
      authorized: false,
      redirectTo: '/signin',
    }
  }
  return {
    authorized: true,
    user: session.user,
  }
}
