import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase, isSupabaseEnabled, type User } from './supabase'

/**
 * Account layer on top of Supabase Auth (email+password and Google OAuth).
 * When Supabase is not configured the provider exposes `enabled: false` and the
 * UI falls back to the anonymous, device-only mode — nothing breaks.
 *
 * On first sign-in the local nickname is carried over into the server profile,
 * so switching to an account never loses the identity a user already had.
 */
interface AuthValue {
  enabled: boolean
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<string | null> // null = ok, string = error key
  signUp: (email: string, password: string) => Promise<string | null>
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  resendConfirmation: (email: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children, localNickname }: { children: ReactNode; localNickname: string | undefined }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isSupabaseEnabled)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const ensureProfile = useCallback(
    async (u: User) => {
      if (!supabase) return
      const { data } = await supabase.from('profiles').select('id').eq('id', u.id).maybeSingle()
      if (!data) {
        await supabase.from('profiles').upsert({
          id: u.id,
          nickname: u.user_metadata?.full_name || u.user_metadata?.name || localNickname || 'Anonim',
        })
      }
    },
    [localNickname],
  )

  const afterAuth = useCallback(
    (u: User | null) => {
      if (u) void ensureProfile(u)
      return u
    },
    [ensureProfile],
  )

  const signIn = useCallback<AuthValue['signIn']>(async (email, password) => {
    if (!supabase) return 'auth.needSupabase'
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message.includes('Invalid login') ? 'auth.errorInvalid' : 'auth.error'
    afterAuth(data.user)
    return null
  }, [afterAuth])

  const signUp = useCallback<AuthValue['signUp']>(async (email, password) => {
    if (!supabase) return 'auth.needSupabase'
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nickname: localNickname } },
    })
    if (error) return error.message.includes('already') ? 'auth.errorExists' : 'auth.error'
    if (data.session) afterAuth(data.user)
    return data.session ? null : 'auth.checkEmail'
  }, [afterAuth, localNickname])

  const signInWithGoogle = useCallback<AuthValue['signInWithGoogle']>(async () => {
    if (!supabase) throw new Error('supabase not configured')
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
  }, [])

  const signOut = useCallback<AuthValue['signOut']>(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setUser(null)
  }, [])

  const resendConfirmation = useCallback(async (email: string) => {
    if (!supabase) return
    await supabase.auth.resend({ type: 'signup', email })
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) return
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) return
    await supabase.auth.updateUser({ password })
  }, [])

  const value = useMemo<AuthValue>(
    () => ({ enabled: isSupabaseEnabled, user, loading, signIn, signUp, signInWithGoogle, signOut, resendConfirmation, resetPassword, updatePassword }),
    [user, loading, signIn, signUp, signInWithGoogle, signOut, resendConfirmation, resetPassword, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const v = useContext(AuthContext)
  if (!v) throw new Error('useAuth outside provider')
  return v
}
