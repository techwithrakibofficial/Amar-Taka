/** Types and defaults for local-only two-factor authentication. */

export const SECURITY_SCHEMA_VERSION = 1 as const

export interface RecoveryCodeSet {
  /** Random salt mixed into every stored recovery-code hash. */
  salt: string
  /** SHA-256 hashes of normalised recovery codes. Plain codes are never stored. */
  hashes: string[]
  generatedAt: string
}

export interface TotpConfig {
  /** Base32 secret stored only on this device. */
  secret: string
  issuer: string
  account: string
  digits: number
  period: number
  algorithm: 'SHA1'
  createdAt: string
  verifiedAt: string
  recovery: RecoveryCodeSet
}

export interface SecurityState {
  schemaVersion: typeof SECURITY_SCHEMA_VERSION
  totp: TotpConfig | null
  emailOtpVerifiedAt: string | null
  updatedAt: string
}

export function createEmptySecurityState(now = new Date()): SecurityState {
  return {
    schemaVersion: SECURITY_SCHEMA_VERSION,
    totp: null,
    emailOtpVerifiedAt: null,
    updatedAt: now.toISOString(),
  }
}

export function hasActiveTotp(state: SecurityState): boolean {
  return Boolean(state.totp && state.totp.secret)
}

export function remainingRecoveryCodes(totp: TotpConfig | null): number {
  return totp?.recovery.hashes.length ?? 0
}
