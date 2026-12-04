import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_SIGNALS,
  getEffectsProfile,
  resolveEffects,
  type AutoReason,
  type DeviceSignals,
  type EffectsMode,
  type EffectsPreference,
  type EffectsProfile,
} from './types'

const STORAGE_KEY = 'amartaka.effects'

interface BatteryManagerLike extends EventTarget {
  level: number
  charging: boolean
}

type CapacitorNavigator = Navigator & {
  deviceMemory?: number
  getBattery?: () => Promise<BatteryManagerLike>
}

export interface EffectsContextValue {
  preference: EffectsPreference
  effectiveMode: EffectsMode
  profile: EffectsProfile
  autoApplied: boolean
  autoReason: AutoReason
  signals: DeviceSignals
  setPreference: (preference: EffectsPreference) => void
}

export const EffectsContext = createContext<EffectsContextValue | null>(null)

function readStoredPreference(): EffectsPreference {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'full' || stored === 'lite' || stored === 'off') {
      return stored
    }
  } catch {
    // Ignore storage restrictions and keep the default.
  }
  return 'full'
}

function readInitialSignals(): DeviceSignals {
  if (typeof window === 'undefined') return DEFAULT_SIGNALS

  const nav = window.navigator as CapacitorNavigator
  return {
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    batteryLevel: null,
    batteryCharging: null,
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  }
}

export function EffectsProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] =
    useState<EffectsPreference>(readStoredPreference)
  const [signals, setSignals] = useState<DeviceSignals>(readInitialSignals)

  // Track the OS reduced-motion setting live.
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return

    const onChange = (event: MediaQueryListEvent) => {
      setSignals((current) => ({ ...current, reducedMotion: event.matches }))
    }

    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])

  // Battery Status API is optional; unsupported WebViews simply skip it.
  useEffect(() => {
    const nav = window.navigator as CapacitorNavigator
    if (typeof nav.getBattery !== 'function') return

    let battery: BatteryManagerLike | null = null
    let cancelled = false

    const sync = () => {
      if (!battery || cancelled) return
      setSignals((current) => ({
        ...current,
        batteryLevel: battery!.level,
        batteryCharging: battery!.charging,
      }))
    }

    nav
      .getBattery()
      .then((manager) => {
        if (cancelled) return
        battery = manager
        sync()
        manager.addEventListener('levelchange', sync)
        manager.addEventListener('chargingchange', sync)
      })
      .catch(() => {
        // Battery information is a progressive enhancement only.
      })

    return () => {
      cancelled = true
      battery?.removeEventListener('levelchange', sync)
      battery?.removeEventListener('chargingchange', sync)
    }
  }, [])

  const resolution = useMemo(
    () => resolveEffects(preference, signals),
    [preference, signals],
  )

  const profile = useMemo(
    () => getEffectsProfile(resolution.mode),
    [resolution.mode],
  )

  const setPreference = useCallback((next: EffectsPreference) => {
    setPreferenceState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Non-fatal; the preference simply will not survive a restart.
    }
  }, [])

  // Publish the effective mode to CSS so blur/motion tokens stay in sync.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.effects = resolution.mode
    root.dataset.effectsPref = preference
    root.dataset.effectsAuto = String(resolution.autoApplied)
  }, [preference, resolution.autoApplied, resolution.mode])

  const value = useMemo<EffectsContextValue>(
    () => ({
      preference,
      effectiveMode: resolution.mode,
      profile,
      autoApplied: resolution.autoApplied,
      autoReason: resolution.reason,
      signals,
      setPreference,
    }),
    [preference, resolution, profile, signals, setPreference],
  )

  return (
    <EffectsContext.Provider value={value}>{children}</EffectsContext.Provider>
  )
}

export function useEffects(): EffectsContextValue {
  const context = useContext(EffectsContext)
  if (!context) {
    throw new Error('useEffects must be used inside <EffectsProvider>')
  }
  return context
}

export function autoReasonTranslationKey(
  reason: AutoReason,
): 'effects.autoReasonLowRam' | 'effects.autoReasonBattery' | 'effects.autoReasonMotion' | 'effects.autoReasonMultiple' {
  switch (reason) {
    case 'lowRam':
      return 'effects.autoReasonLowRam'
    case 'battery':
      return 'effects.autoReasonBattery'
    case 'motion':
      return 'effects.autoReasonMotion'
    default:
      return 'effects.autoReasonMultiple'
  }
}
