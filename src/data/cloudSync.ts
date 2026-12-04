import { mergeBackup, type BackupMergeSummary, type BackupPayload } from './backup'
import { LEDGER_SCHEMA_VERSION, type LedgerState } from '../domain/types'

export const CLOUD_LEDGER_TABLE = 'ledger_snapshots'
export const CLOUD_PROFILE_TABLE = 'profiles'

export function ledgerStateToBackup(
  state: LedgerState,
  exportedAt = new Date().toISOString(),
): BackupPayload {
  return {
    app: 'amar-taka',
    schemaVersion: 1,
    exportedAt,
    transactions: state.transactions.map((transaction) => ({ ...transaction })),
    customCategories: state.customCategories.map((category) => ({ ...category })),
    recurringRules: state.recurringRules.map((rule) => ({ ...rule })),
    lastRecurringRun: state.lastRecurringRun,
  }
}

export interface LedgerMergeResult {
  state: LedgerState
  summary: BackupMergeSummary
}

/**
 * Guest-to-account migration. The local ledger always wins on an id collision,
 * while remote-only rows are merged in after category-name remapping. Running
 * this repeatedly is idempotent, so retries cannot duplicate records.
 */
export function mergeLedgerStates(
  local: LedgerState,
  remote: LedgerState,
  now = new Date().toISOString(),
): LedgerMergeResult {
  const merged = mergeBackup(local, ledgerStateToBackup(remote, now), now)

  return {
    state: {
      ...merged.state,
      schemaVersion: LEDGER_SCHEMA_VERSION,
      updatedAt: now,
    },
    summary: merged.summary,
  }
}

export function countMergeChanges(summary: BackupMergeSummary): number {
  return (
    summary.addedTransactions +
    summary.addedCategories +
    summary.addedRules
  )
}

export function countMergeDuplicates(summary: BackupMergeSummary): number {
  return (
    summary.duplicateTransactions +
    summary.duplicateCategories +
    summary.duplicateRules
  )
}
