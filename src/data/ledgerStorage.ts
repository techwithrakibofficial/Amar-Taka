import {
  isRecord,
} from '../domain/validation'
import { LEDGER_SCHEMA_VERSION, type LedgerState } from '../domain/types'
import { parseLedgerState } from './schema'

export const LEDGER_STORAGE_KEY = 'amartaka.ledger'

export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

export function createEmptyLedgerState(now = new Date()): LedgerState {
  return {
    schemaVersion: LEDGER_SCHEMA_VERSION,
    transactions: [],
    customCategories: [],
    recurringRules: [],
    lastRecurringRun: null,
    updatedAt: now.toISOString(),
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

/**
 * Supports a minimal forward migration: early drafts stored the same shape
 * without a schemaVersion field. Anything unknown is rejected safely.
 */
function migrateStoredState(raw: unknown, now: Date): unknown {
  if (!isRecord(raw)) return raw
  if (raw.schemaVersion !== undefined) return raw

  return {
    schemaVersion: LEDGER_SCHEMA_VERSION,
    transactions: raw.transactions ?? [],
    customCategories: raw.customCategories ?? [],
    recurringRules: raw.recurringRules ?? [],
    lastRecurringRun: raw.lastRecurringRun ?? null,
    updatedAt: raw.updatedAt ?? now.toISOString(),
  }
}

export function loadLedgerState(
  storage: StorageLike | null = browserStorage(),
  now = new Date(),
): LedgerState {
  if (!storage) return createEmptyLedgerState(now)

  try {
    const raw = storage.getItem(LEDGER_STORAGE_KEY)
    if (!raw) return createEmptyLedgerState(now)
    return parseLedgerState(migrateStoredState(JSON.parse(raw), now))
  } catch {
    // Corrupt/unreadable storage must never break the app. The caller can
    // still import a JSON/CSV backup from Settings.
    return createEmptyLedgerState(now)
  }
}

export function saveLedgerState(
  state: LedgerState,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function clearLedgerState(
  storage: StorageLike | null = browserStorage(),
): void {
  if (!storage) return
  try {
    storage.removeItem(LEDGER_STORAGE_KEY)
  } catch {
    // Ignore storage restrictions.
  }
}
