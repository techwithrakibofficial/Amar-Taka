import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SIGNALS,
  getEffectsProfile,
  isBatterySaver,
  isLowRam,
  resolveEffects,
  type DeviceSignals,
} from './types'

const signals = (overrides: Partial<DeviceSignals> = {}): DeviceSignals => ({
  ...DEFAULT_SIGNALS,
  ...overrides,
})

describe('device signal detection', () => {
  it('flags devices with less than 4GB of memory as low RAM', () => {
    expect(isLowRam(signals({ deviceMemory: 2 }))).toBe(true)
    expect(isLowRam(signals({ deviceMemory: 4 }))).toBe(false)
    expect(isLowRam(signals({ deviceMemory: 8 }))).toBe(false)
  })

  it('falls back to CPU count when memory is unavailable', () => {
    expect(isLowRam(signals({ hardwareConcurrency: 2 }))).toBe(true)
    expect(isLowRam(signals({ hardwareConcurrency: 4 }))).toBe(false)
  })

  it('only reports battery saver when unplugged and at or below 20%', () => {
    expect(isBatterySaver(signals({ batteryLevel: 0.1, batteryCharging: false }))).toBe(true)
    expect(isBatterySaver(signals({ batteryLevel: 0.1, batteryCharging: true }))).toBe(false)
    expect(isBatterySaver(signals({ batteryLevel: 0.8, batteryCharging: false }))).toBe(false)
    expect(isBatterySaver(signals({ batteryLevel: null }))).toBe(false)
  })
})

describe('resolveEffects', () => {
  it('keeps full effects on a healthy device', () => {
    expect(resolveEffects('full', signals({ deviceMemory: 8 }))).toEqual({
      mode: 'full',
      autoApplied: false,
      reason: null,
    })
  })

  it('downgrades full to lite on low-RAM devices', () => {
    const result = resolveEffects('full', signals({ deviceMemory: 2 }))
    expect(result.mode).toBe('lite')
    expect(result.autoApplied).toBe(true)
    expect(result.reason).toBe('lowRam')
  })

  it('downgrades full to lite under battery saver', () => {
    const result = resolveEffects(
      'full',
      signals({ deviceMemory: 8, batteryLevel: 0.1, batteryCharging: false }),
    )
    expect(result.mode).toBe('lite')
    expect(result.reason).toBe('battery')
  })

  it('downgrades full to lite when reduced motion is requested', () => {
    const result = resolveEffects('full', signals({ reducedMotion: true }))
    expect(result.mode).toBe('lite')
    expect(result.reason).toBe('motion')
  })

  it('downgrades lite to off under battery saver', () => {
    const result = resolveEffects(
      'lite',
      signals({ batteryLevel: 0.05, batteryCharging: false }),
    )
    expect(result.mode).toBe('off')
    expect(result.autoApplied).toBe(true)
  })

  it('downgrades lite to off on low RAM combined with reduced motion', () => {
    const result = resolveEffects(
      'lite',
      signals({ deviceMemory: 2, reducedMotion: true }),
    )
    expect(result.mode).toBe('off')
    expect(result.reason).toBe('multiple')
  })

  it('keeps lite manually selected on a merely low-RAM device', () => {
    expect(resolveEffects('lite', signals({ deviceMemory: 2 }))).toEqual({
      mode: 'lite',
      autoApplied: false,
      reason: null,
    })
  })

  it('never upgrades or modifies an explicit off choice', () => {
    expect(
      resolveEffects('off', signals({ deviceMemory: 16, batteryLevel: 1 })),
    ).toEqual({ mode: 'off', autoApplied: false, reason: null })
  })
})

describe('getEffectsProfile', () => {
  it('progressively reduces expensive rendering features', () => {
    const full = getEffectsProfile('full')
    const lite = getEffectsProfile('lite')
    const off = getEffectsProfile('off')

    expect(full.blur).toBeGreaterThan(lite.blur)
    expect(lite.blur).toBeGreaterThan(off.blur)
    expect(full.animate).toBe(true)
    expect(lite.animate).toBe(false)
    expect(off.showAurora).toBe(false)
    expect(off.particles).toBe(0)
  })
})
