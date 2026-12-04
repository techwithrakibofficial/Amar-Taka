import { isTimestamp } from '../domain/validation'
import {
  SECURITY_SCHEMA_VERSION,
  createEmptySecurityState,
  type RecoveryCodeSet,
  type SecurityState,
  type TotpConfig,
} from '../domain/security'
import { isBase32Secret } from '../domain/totp'
import type { StorageLike } from './ledgerStorage'

export const SECURITY_STORAGE_KEY = 'amartaka.security'

export class SecurityValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SecurityValidationError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseRecoverySet(raw: unknown): RecoveryCodeSet {
  if (!isRecord(raw)) {
    throw new SecurityValidationError('Recovery codes are missing')
  }
  if (
    typeof raw.salt !== 'string' ||
    !/^[a-f0-9]{16,128}$/i.test(raw.salt)
  ) {
    throw new SecurityValidationError('Recovery salt is invalid')
  }
  if (!Array.isArray(raw.hashes) || raw.hashes.length === 0) {
    throw new SecurityValidationError('Recovery hashes are missing')
  }
  if (
    raw.hashes.some(
      (hash) => typeof hash !== 'string' || !/^[a-f0-9]{64}$/i.test(hash),
    )
  ) {
    throw new SecurityValidationError('Recovery hash is invalid')
  }
  if (!isTimestamp(raw.generatedAt)) {
    throw new SecurityValidationError('Recovery timestamp is invalid')
  }

  return {
    salt: raw.salt,
    hashes: [...raw.hashes] as string[],
    generatedAt: raw.generatedAt,
  }
}

function parseTotp(raw: unknown): TotpConfig {
  if (!isRecord(raw)) throw new SecurityValidationError('TOTP config is invalid')
  if (typeof raw.secret !== 'string' || !isBase32Secret(raw.secret)) {
    throw new SecurityValidationError('TOTP secret is invalid')
  }
  if (
    typeof raw.issuer !== 'string' ||
    raw.issuer.trim() === '' ||
    raw.issuer.length > 80
  ) {
    throw new SecurityValidationError('TOTP issuer is invalid')
  }
  if (
    typeof raw.account !== 'string' ||
    raw.account.trim() === '' ||
    raw.account.length > 160
  ) {
    throw new SecurityValidationError('TOTP account is invalid')
  }
  if (raw.algorithm !== 'SHA1') {
    throw new SecurityValidationError('TOTP algorithm is invalid')
  }
  if (
    typeof raw.digits !== 'number' ||
    !Number.isInteger(raw.digits) ||
    raw.digits < 6 ||
    raw.digits > 10
  ) {
    throw new SecurityValidationError('TOTP digits are invalid')
  }
  if (
    typeof raw.period !== 'number' ||
    !Number.isInteger(raw.period) ||
    raw.period < 15 ||
    raw.period > 120
  ) {
    throw new SecurityValidationError('TOTP period is invalid')
  }
  if (!isTimestamp(raw.createdAt) || !isTimestamp(raw.verifiedAt)) {
    throw new SecurityValidationError('TOTP timestamps are invalid')
  }

  return {
    secret: raw.secret.toUpperCase(),
    issuer: raw.issuer.trim(),
    account: raw.account.trim(),
    digits: raw.digits,
    period: raw.period,
    algorithm: 'SHA1',
    createdAt: raw.createdAt,
    verifiedAt: raw.verifiedAt,
    recovery: parseRecoverySet(raw.recovery),
  }
}

export function parseSecurityState(raw: unknown): SecurityState {
  if (!isRecord(raw)) {
    throw new SecurityValidationError('Security state must be an object')
  }
  if (raw.schemaVersion !== SECURITY_SCHEMA_VERSION) {
    throw new SecurityValidationError('Unsupported security schema version')
  }
  if (!isTimestamp(raw.updatedAt)) {
    throw new SecurityValidationError('Security timestamp is invalid')
  }
  if (
    raw.emailOtpVerifiedAt !== null &&
    !isTimestamp(raw.emailOtpVerifiedAt)
  ) {
    throw new SecurityValidationError('Email OTP timestamp is invalid')
  }

  return {
    schemaVersion: SECURITY_SCHEMA_VERSION,
    totp: raw.totp === null || raw.totp === undefined ? null : parseTotp(raw.totp),
    emailOtpVerifiedAt: raw.emailOtpVerifiedAt,
    updatedAt: raw.updatedAt,
  }
}

function browserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadSecurityState(
  storage: StorageLike | null = browserStorage(),
  now = new Date(),
): SecurityState {
  if (!storage) return createEmptySecurityState(now)

  try {
    const raw = storage.getItem(SECURITY_STORAGE_KEY)
    if (!raw) return createEmptySecurityState(now)
    return parseSecurityState(JSON.parse(raw))
  } catch {
    return createEmptySecurityState(now)
  }
}

export function saveSecurityState(
  state: SecurityState,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(SECURITY_STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
