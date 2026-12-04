import {
  MAX_AMOUNT_BDT,
  roundMoney,
} from './money'
import type {
  CategoryType,
  RecurrenceFrequency,
  TransactionType,
} from './types'

export type ValidationErrorCode =
  | 'invalid-json'
  | 'invalid-csv'
  | 'invalid-schema'
  | 'unsupported-version'

export class LedgerValidationError extends Error {
  code: ValidationErrorCode

  constructor(code: ValidationErrorCode, message: string) {
    super(message)
    this.name = 'LedgerValidationError'
    this.code = code
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isNonEmptyString(
  value: unknown,
  maxLength = 300,
): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= maxLength
  )
}

export function isOptionalString(value: unknown, maxLength = 300): boolean {
  return value === undefined || (typeof value === 'string' && value.length <= maxLength)
}

export function isTransactionType(value: unknown): value is TransactionType {
  return value === 'income' || value === 'expense'
}

export function isCategoryType(value: unknown): value is CategoryType {
  return value === 'income' || value === 'expense' || value === 'both'
}

export function isRecurrenceFrequency(
  value: unknown,
): value is RecurrenceFrequency {
  return (
    value === 'none' ||
    value === 'daily' ||
    value === 'weekly' ||
    value === 'monthly' ||
    value === 'yearly'
  )
}

export function isActiveFrequency(
  value: unknown,
): value is Exclude<RecurrenceFrequency, 'none'> {
  return value !== 'none' && isRecurrenceFrequency(value)
}

export function isPositiveAmount(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= MAX_AMOUNT_BDT
  )
}

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value)
}

/** Validates a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const [year, month, day] = value.split('-').map(Number)
  if (month < 1 || month > 12 || day < 1 || day > 31) return false

  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

export function isTimestamp(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= 40 &&
    Number.isFinite(Date.parse(value))
  )
}

export function normalizeAmount(value: number): number {
  return roundMoney(value)
}
