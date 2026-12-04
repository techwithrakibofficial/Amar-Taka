import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured } from '../config/env'
import { useLedger } from '../data/LedgerProvider'
import { fetchCloudLedger, saveCloudLedger } from '../data/cloudRepository'
import { mergeLedgerStates } from '../data/cloudSync'
import { normalizePhoneNumber } from '../domain/profile'
import type { LedgerState } from '../domain/types'
import { getSupabaseClient } from './supabase'

export type AuthStatus = 'loading' | 'guest' | 'authenticated'

export interface AuthActionResult {
  error: string | null
  needsConfirmation?: boolean
}

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  session: Session | null
  configured: boolean
  syncing: boolean
  lastSyncedAt: string | null
  syncError: string | null
  signUpEmail: (email: string, password: string) => Promise<AuthActionResult>
  signInEmail: (email: string, password: string) => Promise<AuthActionResult>
  sendPhoneOtp: (phone: string) => Promise<AuthActionResult>
  verifyPhoneOtp: (phone: string, token: string) => Promise<AuthActionResult>
  signInFacebook: () => Promise<AuthActionResult>
  sendEmailOtp: (email: string) => Promise<AuthActionResult>
  verifyEmailOtp: (email: string, token: string) => Promise<AuthActionResult>
  signOut: () => Promise<void>
  syncNow: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return 'Unknown error'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const ledger = useLedger()
  const [status, setStatus] = useState<AuthStatus>(
    isSupabaseConfigured ? 'loading' : 'guest',
  )
  const [session, setSession] = useState<Session | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)

  const stateRef = useRef<LedgerState>(ledger.state)
  const adoptRef = useRef(ledger.adoptLedgerState)
  const runningRef = useRef(false)
  const lastPushedRef = useRef<string | null>(null)
  const syncedUserRef = useRef<string | null>(null)
  const initialSyncOkRef = useRef(false)

  useEffect(() => {
    stateRef.current = ledger.state
  }, [ledger.state])

  useEffect(() => {
    adoptRef.current = ledger.adoptLedgerState
  }, [ledger.adoptLedgerState])

  // Restore an existing session and follow sign-in/out events.
  useEffect(() => {
    if (!isSupabaseConfigured) return

    let cancelled = false
    let unsubscribe: (() => void) | undefined

    const initialise = async () => {
      const supabase = await getSupabaseClient()
      if (!supabase || cancelled) return

      try {
        const { data } = await supabase.auth.getSession()
        if (cancelled) return
        setSession(data.session)
        setStatus(data.session ? 'authenticated' : 'guest')
      } catch {
        if (!cancelled) setStatus('guest')
      }

      const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        setSession(nextSession)
        setStatus(nextSession ? 'authenticated' : 'guest')
      })
      unsubscribe = () => data.subscription.unsubscribe()
    }

    void initialise()

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [])

  const pushCurrentLedger = useCallback(async (userId: string) => {
    if (runningRef.current) return
    runningRef.current = true
    setSyncing(true)
    setSyncError(null)

    try {
      await saveCloudLedger(userId, stateRef.current)
      lastPushedRef.current = stateRef.current.updatedAt
      setLastSyncedAt(new Date().toISOString())
    } catch (error) {
      setSyncError(errorMessage(error))
    } finally {
      runningRef.current = false
      setSyncing(false)
    }
  }, [])

  const performFullSync = useCallback(async (userId: string) => {
    if (runningRef.current) return
    runningRef.current = true
    setSyncing(true)
    setSyncError(null)

    try {
      const remote = await fetchCloudLedger(userId)
      const next = remote
        ? mergeLedgerStates(stateRef.current, remote).state
        : stateRef.current

      if (remote) {
        adoptRef.current(next)
        stateRef.current = next
      }

      await saveCloudLedger(userId, next)
      lastPushedRef.current = next.updatedAt
      initialSyncOkRef.current = true
      setLastSyncedAt(new Date().toISOString())
    } catch (error) {
      setSyncError(errorMessage(error))
    } finally {
      runningRef.current = false
      setSyncing(false)
    }
  }, [])

  // Automatically migrate local guest data on the first authenticated render.
  useEffect(() => {
    if (status === 'guest') {
      syncedUserRef.current = null
      lastPushedRef.current = null
      initialSyncOkRef.current = false
      setLastSyncedAt(null)
      setSyncError(null)
      return
    }

    const user = session?.user ?? null
    if (status !== 'authenticated' || !user) return
    if (syncedUserRef.current === user.id) return

    syncedUserRef.current = user.id
    initialSyncOkRef.current = false
    void performFullSync(user.id)
  }, [status, session, performFullSync])

  // Debounced push after local guest/account edits.
  useEffect(() => {
    const user = session?.user ?? null
    if (status !== 'authenticated' || !user) return
    if (!initialSyncOkRef.current || runningRef.current) return
    if (ledger.state.updatedAt === lastPushedRef.current) return

    const timer = window.setTimeout(() => {
      void pushCurrentLedger(user.id)
    }, 1400)

    return () => window.clearTimeout(timer)
  }, [ledger.state, status, session, pushCurrentLedger])

  // Retry the full reconciliation when connectivity returns.
  useEffect(() => {
    const handleOnline = () => {
      const user = session?.user ?? null
      if (status === 'authenticated' && user) {
        void performFullSync(user.id)
      }
    }

    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [status, session, performFullSync])

  const signUpEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const supabase = await getSupabaseClient()
      if (!supabase) return { error: 'Cloud sync is not configured' }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      if (error) return { error: error.message }
      return { error: null, needsConfirmation: !data.session }
    },
    [],
  )

  const signInEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const supabase = await getSupabaseClient()
      if (!supabase) return { error: 'Cloud sync is not configured' }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      return { error: error ? error.message : null }
    },
    [],
  )

  const sendPhoneOtp = useCallback(
    async (phone: string): Promise<AuthActionResult> => {
      const normalized = normalizePhoneNumber(phone)
      if (!normalized) return { error: 'Enter a valid phone number' }

      const supabase = await getSupabaseClient()
      if (!supabase) return { error: 'Cloud sync is not configured' }

      const { error } = await supabase.auth.signInWithOtp({ phone: normalized })
      return { error: error ? error.message : null }
    },
    [],
  )

  const verifyPhoneOtp = useCallback(
    async (phone: string, token: string): Promise<AuthActionResult> => {
      const normalized = normalizePhoneNumber(phone)
      if (!normalized) return { error: 'Enter a valid phone number' }

      const supabase = await getSupabaseClient()
      if (!supabase) return { error: 'Cloud sync is not configured' }

      const { error } = await supabase.auth.verifyOtp({
        phone: normalized,
        token: token.trim(),
        type: 'sms',
      })
      return { error: error ? error.message : null }
    },
    [],
  )

  const signInFacebook = useCallback(async (): Promise<AuthActionResult> => {
    const supabase = await getSupabaseClient()
    if (!supabase) return { error: 'Cloud sync is not configured' }

    const redirectTo =
      typeof window === 'undefined' ? undefined : window.location.origin
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'facebook',
      options: redirectTo ? { redirectTo } : undefined,
    })
    return { error: error ? error.message : null }
  }, [])

  const sendEmailOtp = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const supabase = await getSupabaseClient()
      if (!supabase) return { error: 'Cloud sync is not configured' }

      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: false },
      })
      return { error: error ? error.message : null }
    },
    [],
  )

  const verifyEmailOtp = useCallback(
    async (email: string, token: string): Promise<AuthActionResult> => {
      const supabase = await getSupabaseClient()
      if (!supabase) return { error: 'Cloud sync is not configured' }

      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: 'email',
      })
      return { error: error ? error.message : null }
    },
    [],
  )

  const signOut = useCallback(async () => {
    const supabase = await getSupabaseClient()
    await supabase?.auth.signOut()
    setSession(null)
    setStatus('guest')
    syncedUserRef.current = null
    lastPushedRef.current = null
    initialSyncOkRef.current = false
    setLastSyncedAt(null)
    setSyncError(null)
  }, [])

  const syncNow = useCallback(async () => {
    const user = session?.user ?? null
    if (!user) return
    await performFullSync(user.id)
  }, [session, performFullSync])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: session?.user ?? null,
      session,
      configured: isSupabaseConfigured,
      syncing,
      lastSyncedAt,
      syncError,
      signUpEmail,
      signInEmail,
      sendPhoneOtp,
      verifyPhoneOtp,
      signInFacebook,
      sendEmailOtp,
      verifyEmailOtp,
      signOut,
      syncNow,
    }),
    [
      status,
      session,
      syncing,
      lastSyncedAt,
      syncError,
      signUpEmail,
      signInEmail,
      sendPhoneOtp,
      verifyPhoneOtp,
      signInFacebook,
      sendEmailOtp,
      verifyEmailOtp,
      signOut,
      syncNow,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
