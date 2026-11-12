import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { Loader2, AlertCircle, Sparkles } from 'lucide-react'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let isMounted = true

    const handleAuthCallback = async () => {
      try {
        // 1. Check for PKCE authorization code in URL query params
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')

        if (code) {
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
          if (exchangeError) throw exchangeError
          if (data?.session && isMounted) {
            navigate('/dashboard', { replace: true })
            return
          }
        }

        // 2. Check existing session (implicit token or already exchanged)
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError

        if (sessionData?.session && isMounted) {
          navigate('/dashboard', { replace: true })
          return
        }

        // 3. Fallback listener for auth state change
        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
          if (session && isMounted) {
            authListener.subscription.unsubscribe()
            navigate('/dashboard', { replace: true })
          }
        })

        // 4. Timeout fallback if no session is retrieved within 4 seconds
        setTimeout(() => {
          if (isMounted) {
            navigate('/signin', { replace: true })
          }
        }, 4000)
      } catch (err) {
        console.error('Error handling auth callback:', err)
        if (isMounted) {
          setErrorMsg(err.message || 'Google authentication callback failed.')
          setTimeout(() => {
            navigate('/signin', { replace: true })
          }, 3500)
        }
      }
    }

    handleAuthCallback()

    return () => {
      isMounted = false
    }
  }, [navigate])

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8F7FF] dark:bg-[#0F0D1A] text-[#1F2937] dark:text-[#F8F7FF] p-4 relative overflow-hidden transition-colors duration-200">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-[#7C3AED]/10 dark:bg-[#8B5CF6]/15 rounded-full blur-[120px] pointer-events-none" />

      {errorMsg ? (
        <div className="flex flex-col items-center gap-3.5 text-center max-w-sm p-6 rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl relative z-10 animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 dark:text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-300">{errorMsg}</p>
          <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Redirecting you back to sign in...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 text-center p-8 rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl relative z-10 max-w-sm backdrop-blur-xl">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-[#7C3AED]/10 dark:bg-[#8B5CF6]/15 border border-[#7C3AED]/20 dark:border-[#8B5CF6]/30 flex items-center justify-center shadow-lg shadow-violet-500/10">
              <Sparkles className="w-7 h-7 text-[#7C3AED] dark:text-[#A78BFA] animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-[#1E1A33] border border-[#E9E5F5] dark:border-violet-400/30 flex items-center justify-center">
              <Loader2 className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] animate-spin" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1F2937] dark:text-white">Connecting with Google</h3>
            <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1">Verifying your AppliBot session with Supabase...</p>
          </div>
        </div>
      )}
    </div>
  )
}
