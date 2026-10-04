import React, { useEffect, useState } from 'react'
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white p-4 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      {errorMsg ? (
        <div className="flex flex-col items-center gap-3.5 text-center max-w-sm p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl relative z-10 animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-rose-300">{errorMsg}</p>
          <p className="text-xs text-slate-500">Redirecting you back to sign in...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 text-center p-8 rounded-3xl bg-slate-900/80 border border-slate-800/90 shadow-2xl relative z-10 max-w-sm backdrop-blur-xl">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center backdrop-blur-xl shadow-lg shadow-indigo-500/10">
              <Sparkles className="w-7 h-7 text-indigo-400 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center">
              <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">Connecting with Google</h3>
            <p className="text-xs text-slate-400 mt-1">Verifying your AppliBot session with Supabase...</p>
          </div>
        </div>
      )}
    </div>
  )
}
