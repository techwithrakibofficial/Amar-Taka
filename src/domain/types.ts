/** Core domain types for the offline Amar Taka ledger. */

export type TransactionType = 'income' | 'expense'

export type RecurrenceFrequency =
  | 'none'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'

export type CategoryType = TransactionType | 'both'

export interface Category {
  id: string
  nameEn: string
  nameBn: string
  type: CategoryType
  /** Hex colour used by list dots and chart segments. */
  color: string
  /** False for built-in categories, true for user-created ones. */
  custom: boolean
}

export interface Transaction {
  id: string
  type: TransactionType
  /** Positive BDT amount rounded to two decimals. */
  amount: number
  categoryId: string
  /** Calendar date in YYYY-MM-DD form. */
  date: string
  note: string
  recurrence: RecurrenceFrequency
  /** Present on generated occurrences and on the first entry of a series. */
  recurringRuleId?: string
  createdAt: string
  updatedAt: string
}

export interface RecurringRule {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  note: string
  frequency: Exclude<RecurrenceFrequency, 'none'>
  startDate: string
  /** Next date that should be materialised into a transaction. */
  nextDate: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export const LEDGER_SCHEMA_VERSION = 1 as const

export interface LedgerState {
  schemaVersion: typeof LEDGER_SCHEMA_VERSION
  transactions: Transaction[]
  /** Built-in categories live in code; only user-created ones are stored. */
  customCategories: Category[]
  recurringRules: RecurringRule[]
  lastRecurringRun: string | null
  updatedAt: string
}

export interface TransactionInput {
  type: TransactionType
  amount: number
  categoryId: string
  date: string
  note: string
  recurrence: RecurrenceFrequency
}

export interface CategoryInput {
  nameEn: string
  nameBn: string
  type: CategoryType
  color: string
}

export interface LedgerFilters {
  query: string
  type: TransactionType | 'all'
  categoryId: string | 'all'
  from: string
  to: string
}
