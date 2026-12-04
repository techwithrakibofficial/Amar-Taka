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
import { useAuth } from '../auth/AuthProvider'
import { fetchCloudProfile, saveCloudProfile } from '../data/cloudRepository'
import {
  loadUserProfile,
  saveUserProfile,
} from '../data/profileStorage'
import {
  loadSecurityState,
  saveSecurityState,
} from '../data/securityStorage'
import {
  emptySocialLink,
  mergeProfiles,
  normalizePhoneNumber,
  normalizeSocialLink,
  validatePhoneDraft,
  type PhoneDraft,
  type PhoneValidationIssue,
  type ProfilePhone,
  type SocialLink,
  type SocialPlatform,
  type UserProfile,
} from '../domain/profile'
import {
  createEmptySecurityState,
  type RecoveryCodeSet,
  type SecurityState,
  type TotpConfig,
} from '../domain/security'

export interface PhoneMutationResult {
  ok: boolean
  issues: PhoneValidationIssue[]
  phone?: ProfilePhone
}

export interface SocialMutationResult {
  ok: boolean
  link?: SocialLink
}

export interface ProfileContextValue {
  profile: UserProfile
  security: SecurityState
  syncing: boolean
  syncError: string | null
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'displayName' | 'avatarDataUrl'>>,
  ) => void
  addPhone: (draft: PhoneDraft) => PhoneMutationResult
  updatePhone: (id: string, draft: PhoneDraft) => PhoneMutationResult
  removePhone: (id: string) => void
  setSocial: (platform: SocialPlatform, handle: string) => SocialMutationResult
  removeSocial: (platform: SocialPlatform) => void
  enableTotp: (
    config: Omit<TotpConfig, 'createdAt' | 'verifiedAt'>,
  ) => void
  disableTotp: () => void
  replaceRecoveryCodes: (set: RecoveryCodeSet) => void
  markEmailOtpVerified: () => void
  resetProfile: () => void
}

export const ProfileContext = createContext<ProfileContextValue | null>(null)

function createId(prefix: string): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error'
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile())
  const [security, setSecurity] = useState<SecurityState>(() =>
    loadSecurityState(),
  )
  const [syncing, setSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)

  const profileRef = useRef(profile)
  const runningRef = useRef(false)
  const lastPushedRef = useRef<string | null>(null)
  const syncedUserRef = useRef<string | null>(null)
  const initialSyncOkRef = useRef(false)

  useEffect(() => {
    profileRef.current = profile
  }, [profile])

  const commitProfile = useCallback((next: UserProfile) => {
    profileRef.current = next
    setProfile(next)
  }, [])

  useEffect(() => {
    saveUserProfile(profile)
  }, [profile])

  useEffect(() => {
    saveSecurityState(security)
  }, [security])

  const performProfileSync = useCallback(async (userId: string) => {
    if (runningRef.current) return
    runningRef.current = true
    setSyncing(true)
    setSyncError(null)

    try {
      const remote = await fetchCloudProfile(userId)
      const next = remote
        ? mergeProfiles(profileRef.current, remote)
        : profileRef.current

      if (remote) {
        commitProfile(next)
      }

      await saveCloudProfile(userId, next)
      lastPushedRef.current = next.updatedAt
      initialSyncOkRef.current = true
    } catch (error) {
      setSyncError(errorMessage(error))
    } finally {
      runningRef.current = false
      setSyncing(false)
    }
  }, [commitProfile])

  useEffect(() => {
    if (status === 'guest') {
      syncedUserRef.current = null
      lastPushedRef.current = null
      initialSyncOkRef.current = false
      setSyncError(null)
      return
    }

    if (status !== 'authenticated' || !user) return
    if (syncedUserRef.current === user.id) return

    syncedUserRef.current = user.id
    initialSyncOkRef.current = false
    void performProfileSync(user.id)
  }, [status, user, performProfileSync])

  useEffect(() => {
    if (status !== 'authenticated' || !user) return
    if (!initialSyncOkRef.current || runningRef.current) return
    if (profile.updatedAt === lastPushedRef.current) return

    const timer = window.setTimeout(() => {
      if (runningRef.current) return
      runningRef.current = true
      setSyncing(true)
      setSyncError(null)

      void saveCloudProfile(user.id, profileRef.current)
        .then(() => {
          lastPushedRef.current = profileRef.current.updatedAt
        })
        .catch((error: unknown) => {
          setSyncError(errorMessage(error))
        })
        .finally(() => {
          runningRef.current = false
          setSyncing(false)
        })
    }, 1600)

    return () => window.clearTimeout(timer)
  }, [profile, status, user])

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'displayName' | 'avatarDataUrl'>>) => {
      commitProfile({
        ...profileRef.current,
        ...patch,
        updatedAt: new Date().toISOString(),
      })
    },
    [commitProfile],
  )

  const addPhone = useCallback(
    (draft: PhoneDraft): PhoneMutationResult => {
      const current = profileRef.current
      const issues = validatePhoneDraft(draft, current.phones)
      if (issues.length > 0) return { ok: false, issues }

      const number = normalizePhoneNumber(draft.number)
      if (!number) return { ok: false, issues: ['invalid-number'] }

      const now = new Date().toISOString()
      const phone: ProfilePhone = {
        id: createId('phone'),
        number,
        labelEn: draft.labelEn.trim(),
        labelBn: draft.labelBn.trim(),
        note: draft.note.trim(),
        createdAt: now,
        updatedAt: now,
      }

      commitProfile({
        ...current,
        phones: [...current.phones, phone],
        updatedAt: now,
      })

      return { ok: true, issues: [], phone }
    },
    [commitProfile],
  )

  const updatePhone = useCallback(
    (id: string, draft: PhoneDraft): PhoneMutationResult => {
      const current = profileRef.current
      const existing = current.phones.find((phone) => phone.id === id)
      if (!existing) return { ok: false, issues: ['invalid-number'] }

      const issues = validatePhoneDraft(draft, current.phones, id)
      if (issues.length > 0) return { ok: false, issues }

      const number = normalizePhoneNumber(draft.number)
      if (!number) return { ok: false, issues: ['invalid-number'] }

      const now = new Date().toISOString()
      const phone: ProfilePhone = {
        ...existing,
        number,
        labelEn: draft.labelEn.trim(),
        labelBn: draft.labelBn.trim(),
        note: draft.note.trim(),
        updatedAt: now,
      }

      commitProfile({
        ...current,
        phones: current.phones.map((item) =>
          item.id === id ? phone : item,
        ),
        updatedAt: now,
      })

      return { ok: true, issues: [], phone }
    },
    [commitProfile],
  )

  const removePhone = useCallback(
    (id: string) => {
      const current = profileRef.current
      commitProfile({
        ...current,
        phones: current.phones.filter((phone) => phone.id !== id),
        updatedAt: new Date().toISOString(),
      })
    },
    [commitProfile],
  )

  const setSocial = useCallback(
    (platform: SocialPlatform, handle: string): SocialMutationResult => {
      const normalized = normalizeSocialLink(platform, handle)
      if (!normalized) return { ok: false }

      const now = new Date().toISOString()
      const link: SocialLink = {
        platform,
        handle: normalized.handle,
        url: normalized.url,
        verified: true,
        updatedAt: now,
      }
      const current = profileRef.current

      commitProfile({
        ...current,
        socials: { ...current.socials, [platform]: link },
        updatedAt: now,
      })

      return { ok: true, link }
    },
    [commitProfile],
  )

  const removeSocial = useCallback(
    (platform: SocialPlatform) => {
      const now = new Date().toISOString()
      const current = profileRef.current
      commitProfile({
        ...current,
        socials: {
          ...current.socials,
          [platform]: emptySocialLink(platform, now),
        },
        updatedAt: now,
      })
    },
    [commitProfile],
  )

  const enableTotp = useCallback(
    (config: Omit<TotpConfig, 'createdAt' | 'verifiedAt'>) => {
      const now = new Date().toISOString()
      setSecurity((current) => ({
        ...current,
        totp: { ...config, createdAt: now, verifiedAt: now },
        updatedAt: now,
      }))
    },
    [],
  )

  const disableTotp = useCallback(() => {
    setSecurity((current) => ({
      ...current,
      totp: null,
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const replaceRecoveryCodes = useCallback((set: RecoveryCodeSet) => {
    setSecurity((current) => ({
      ...current,
      totp: current.totp ? { ...current.totp, recovery: set } : null,
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const markEmailOtpVerified = useCallback(() => {
    setSecurity((current) => ({
      ...current,
      emailOtpVerifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const resetProfile = useCallback(() => {
    setProfile(loadUserProfile(null))
    setSecurity(createEmptySecurityState())
  }, [])

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      security,
      syncing,
      syncError,
      updateProfile,
      addPhone,
      updatePhone,
      removePhone,
      setSocial,
      removeSocial,
      enableTotp,
      disableTotp,
      replaceRecoveryCodes,
      markEmailOtpVerified,
      resetProfile,
    }),
    [
      profile,
      security,
      syncing,
      syncError,
      updateProfile,
      addPhone,
      updatePhone,
      removePhone,
      setSocial,
      removeSocial,
      enableTotp,
      disableTotp,
      replaceRecoveryCodes,
      markEmailOtpVerified,
      resetProfile,
    ],
  )

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  )
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext)
  if (!context) {
    throw new Error('useProfile must be used inside <ProfileProvider>')
  }
  return context
}
