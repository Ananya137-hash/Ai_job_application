import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { Loader2, AlertCircle } from 'lucide-react'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    // Process Supabase OAuth callback tokens
    const handleAuthCallback = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (error) throw error

        if (data?.session) {
          navigate('/dashboard', { replace: true })
        } else {
          // Listen for next auth state change in case token is being exchanged
          const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (session) {
              authListener.subscription.unsubscribe()
              navigate('/dashboard', { replace: true })
            }
          })

          // Fallback timeout in case no session is recovered
          setTimeout(() => {
            navigate('/signin', { replace: true })
          }, 3500)
        }
      } catch (err) {
        console.error('Error handling auth callback:', err)
        setErrorMsg(err.message || 'Authentication callback failed.')
        setTimeout(() => {
          navigate('/signin', { replace: true })
        }, 3000)
      }
    }

    handleAuthCallback()
  }, [navigate])

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white p-4">
      {errorMsg ? (
        <div className="flex flex-col items-center gap-3 text-center max-w-sm">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-rose-300">{errorMsg}</p>
          <p className="text-xs text-slate-500">Redirecting you back to sign in...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center backdrop-blur-xl animate-pulse">
            <Loader2 className="w-7 h-7 text-indigo-400 animate-spin" />
          </div>
          <div>
            <p className="text-base font-semibold text-slate-100">Authenticating with Google...</p>
            <p className="text-xs text-slate-500 mt-1">Establishing secure session with Supabase</p>
          </div>
        </div>
      )}
    </div>
  )
}
