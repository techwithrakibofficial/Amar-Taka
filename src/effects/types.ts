export type EffectsPreference = 'full' | 'lite' | 'off'
export type EffectsMode = EffectsPreference
export type AutoReason = 'lowRam' | 'battery' | 'motion' | 'multiple' | null

export interface DeviceSignals {
  /** navigator.deviceMemory in GB, when the WebView exposes it. */
  deviceMemory?: number
  /** Logical CPU cores reported by navigator.hardwareConcurrency. */
  hardwareConcurrency?: number
  /** Battery level between 0 and 1, or null when unknown. */
  batteryLevel?: number | null
  /** Whether the device is plugged in, or null when unknown. */
  batteryCharging?: boolean | null
  /** System-level prefers-reduced-motion preference. */
  reducedMotion: boolean
}

export interface EffectsResolution {
  mode: EffectsMode
  autoApplied: boolean
  reason: AutoReason
}

export interface EffectsProfile {
  blur: number
  saturation: number
  showAurora: boolean
  animate: boolean
  /** Number of floating ambient particles to render. */
  particles: number
  transitionDuration: number
}

export const DEFAULT_SIGNALS: DeviceSignals = {
  deviceMemory: undefined,
  hardwareConcurrency: undefined,
  batteryLevel: null,
  batteryCharging: null,
  reducedMotion: false,
}

export function isLowRam(signals: DeviceSignals): boolean {
  const memoryKnown =
    typeof signals.deviceMemory === 'number' && signals.deviceMemory > 0
  if (memoryKnown && (signals.deviceMemory as number) < 4) return true

  if (!memoryKnown && typeof signals.hardwareConcurrency === 'number') {
    return signals.hardwareConcurrency <= 2
  }

  return false
}

export function isBatterySaver(signals: DeviceSignals): boolean {
  return (
    typeof signals.batteryLevel === 'number' &&
    signals.batteryLevel <= 0.2 &&
    signals.batteryCharging === false
  )
}

/**
 * Resolves the visual-effects mode the app should actually use.
 *
 * - `full` auto-downgrades to `lite` on low-RAM devices, battery saver,
 *   or when the OS asks for reduced motion.
 * - `lite` auto-downgrades to `off` under battery saver, or low-RAM +
 *   reduced motion together.
 * - `off` always stays off.
 */
export function resolveEffects(
  preference: EffectsPreference,
  signals: DeviceSignals,
): EffectsResolution {
  if (preference === 'off') {
    return { mode: 'off', autoApplied: false, reason: null }
  }

  const reasons: Exclude<AutoReason, 'multiple' | null>[] = []
  if (isLowRam(signals)) reasons.push('lowRam')
  if (isBatterySaver(signals)) reasons.push('battery')
  if (signals.reducedMotion) reasons.push('motion')

  let mode: EffectsMode = preference

  if (preference === 'full' && reasons.length > 0) {
    mode = 'lite'
  }

  if (
    preference === 'lite' &&
    (isBatterySaver(signals) || (isLowRam(signals) && signals.reducedMotion))
  ) {
    mode = 'off'
  }

  if (mode === preference) {
    return { mode, autoApplied: false, reason: null }
  }

  const reason: AutoReason =
    reasons.length > 1 ? 'multiple' : (reasons[0] ?? null)

  return { mode, autoApplied: true, reason }
}

export function getEffectsProfile(mode: EffectsMode): EffectsProfile {
  switch (mode) {
    case 'full':
      return {
        blur: 22,
        saturation: 1.5,
        showAurora: true,
        animate: true,
        particles: 14,
        transitionDuration: 0.42,
      }
    case 'lite':
      return {
        blur: 9,
        saturation: 1.18,
        showAurora: true,
        animate: false,
        particles: 0,
        transitionDuration: 0.16,
      }
    case 'off':
    default:
      return {
        blur: 0,
        saturation: 1,
        showAurora: false,
        animate: false,
        particles: 0,
        transitionDuration: 0,
      }
  }
}

export const EFFECTS_PREFERENCES: EffectsPreference[] = ['full', 'lite', 'off']
