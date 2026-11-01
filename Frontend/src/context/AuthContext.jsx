import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

const AuthContext = createContext({
  user: null,
  session: null,
  profile: null,
  loading: true,
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signInWithGoogle: async () => {},
  changeGoogleAccount: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Fetch user profile from public.profiles (or auto-provision if missing)
  const fetchProfile = async (userId, userMetadata = null, userEmail = '') => {
    if (!userId) {
      setProfile(null)
      return null
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.warn('Could not fetch user profile:', error.message)
      }

      if (data) {
        setProfile(data)
        return data
      }

      // If user profile is not yet in profiles table, create initial record
      const initialProfile = {
        id: userId,
        email: userEmail || userMetadata?.email || '',
        full_name:
          userMetadata?.full_name ||
          userMetadata?.name ||
          (userEmail ? userEmail.split('@')[0] : 'Applicant'),
        avatar_url: userMetadata?.avatar_url || userMetadata?.picture || null,
        skills: [],
        education_json: [],
        experience_json: [],
        projects_json: [],
        certifications_json: [],
        profile_score: 0,
        has_completed_onboarding: false,
        experience_years: 0,
      }

      const { data: created, error: insertError } = await supabase
        .from('profiles')
        .upsert(initialProfile)
        .select()
        .maybeSingle()

      if (!insertError && created) {
        setProfile(created)
        return created
      }

      return null
    } catch (err) {
      console.error('Error fetching or creating profile:', err)
      return null
    }
  }

  useEffect(() => {
    let mounted = true

    // 1. Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(
          session.user.id,
          session.user.user_metadata,
          session.user.email
        )
      }
      setLoading(false)
    })

    // 2. Real-time auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return
      setSession(newSession)
      setUser(newSession?.user ?? null)

      if (newSession?.user) {
        await fetchProfile(
          newSession.user.id,
          newSession.user.user_metadata,
          newSession.user.email
        )
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Sign in with Email and Password
  const signInWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw error
    return data
  }

  // Sign up with Email and Password
  const signUpWithEmail = async (email, password, fullName = '') => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    })
    if (error) throw error
    return data
  }

  // Sign in with Google OAuth
  const signInWithGoogle = async () => {
    const redirectUrl = `${window.location.origin}/auth/callback`
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })
    if (error) throw error
    return data
  }

  // Change / Switch Login Google Account (forces Google account chooser prompt)
  const changeGoogleAccount = async () => {
    const redirectUrl = `${window.location.origin}/auth/callback`
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    })
    if (error) throw error
    return data
  }

  // Sign out
  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
    setSession(null)
    setProfile(null)
  }

  const refreshProfile = async () => {
    if (user?.id) {
      return await fetchProfile(user.id, user.user_metadata, user.email)
    }
  }

  const value = {
    user,
    session,
    profile,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    changeGoogleAccount,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
