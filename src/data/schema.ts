import { normalizeAmount } from '../domain/validation'
import {
  isActiveFrequency,
  isCategoryType,
  isHexColor,
  isIsoDate,
  isNonEmptyString,
  isOptionalString,
  isPositiveAmount,
  isRecord,
  isRecurrenceFrequency,
  isTimestamp,
  isTransactionType,
  LedgerValidationError,
} from '../domain/validation'
import {
  LEDGER_SCHEMA_VERSION,
  type Category,
  type LedgerState,
  type RecurringRule,
  type Transaction,
} from '../domain/types'

function fail(message: string): never {
  throw new LedgerValidationError('invalid-schema', message)
}

export function parseCategory(raw: unknown): Category {
  if (!isRecord(raw)) fail('Category must be an object')
  if (!isNonEmptyString(raw.id, 100)) fail('Category id is invalid')
  if (!isNonEmptyString(raw.nameEn, 80)) fail('Category English name is invalid')
  if (!isNonEmptyString(raw.nameBn, 80)) fail('Category Bangla name is invalid')
  if (!isCategoryType(raw.type)) fail('Category type is invalid')
  if (!isHexColor(raw.color)) fail('Category colour is invalid')
  if (typeof raw.custom !== 'boolean') fail('Category custom flag is invalid')

  return {
    id: raw.id.trim(),
    nameEn: raw.nameEn.trim(),
    nameBn: raw.nameBn.trim(),
    type: raw.type,
    color: raw.color,
    custom: raw.custom,
  }
}

export function parseTransaction(raw: unknown): Transaction {
  if (!isRecord(raw)) fail('Transaction must be an object')
  if (!isNonEmptyString(raw.id, 120)) fail('Transaction id is invalid')
  if (!isTransactionType(raw.type)) fail('Transaction type is invalid')
  if (!isPositiveAmount(raw.amount)) fail('Transaction amount is invalid')
  if (!isNonEmptyString(raw.categoryId, 100)) {
    fail('Transaction category is invalid')
  }
  if (!isIsoDate(raw.date)) fail('Transaction date is invalid')
  if (
    raw.note !== undefined &&
    (typeof raw.note !== 'string' || raw.note.length > 500)
  ) {
    fail('Transaction note is invalid')
  }
  if (!isRecurrenceFrequency(raw.recurrence)) {
    fail('Transaction recurrence is invalid')
  }
  if (!isOptionalString(raw.recurringRuleId, 120)) {
    fail('Transaction recurring rule id is invalid')
  }
  if (!isTimestamp(raw.createdAt)) fail('Transaction created date is invalid')
  if (!isTimestamp(raw.updatedAt)) fail('Transaction updated date is invalid')

  return {
    id: raw.id.trim(),
    type: raw.type,
    amount: normalizeAmount(raw.amount),
    categoryId: raw.categoryId.trim(),
    date: raw.date,
    note: typeof raw.note === 'string' ? raw.note : '',
    recurrence: raw.recurrence,
    ...(typeof raw.recurringRuleId === 'string' &&
    raw.recurringRuleId.trim() !== ''
      ? { recurringRuleId: raw.recurringRuleId.trim() }
      : {}),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

export function parseRecurringRule(raw: unknown): RecurringRule {
  if (!isRecord(raw)) fail('Recurring rule must be an object')
  if (!isNonEmptyString(raw.id, 120)) fail('Recurring rule id is invalid')
  if (!isTransactionType(raw.type)) fail('Recurring rule type is invalid')
  if (!isPositiveAmount(raw.amount)) fail('Recurring rule amount is invalid')
  if (!isNonEmptyString(raw.categoryId, 100)) {
    fail('Recurring rule category is invalid')
  }
  if (
    raw.note !== undefined &&
    (typeof raw.note !== 'string' || raw.note.length > 500)
  ) {
    fail('Recurring rule note is invalid')
  }
  if (!isActiveFrequency(raw.frequency)) {
    fail('Recurring rule frequency is invalid')
  }
  if (!isIsoDate(raw.startDate)) fail('Recurring rule start date is invalid')
  if (!isIsoDate(raw.nextDate)) fail('Recurring rule next date is invalid')
  if (raw.nextDate < raw.startDate) {
    fail('Recurring rule next date precedes its start date')
  }
  if (typeof raw.active !== 'boolean') fail('Recurring rule active flag is invalid')
  if (!isTimestamp(raw.createdAt)) fail('Recurring rule created date is invalid')
  if (!isTimestamp(raw.updatedAt)) fail('Recurring rule updated date is invalid')

  return {
    id: raw.id.trim(),
    type: raw.type,
    amount: normalizeAmount(raw.amount),
    categoryId: raw.categoryId.trim(),
    note: typeof raw.note === 'string' ? raw.note : '',
    frequency: raw.frequency,
    startDate: raw.startDate,
    nextDate: raw.nextDate,
    active: raw.active,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

export function parseLedgerState(raw: unknown): LedgerState {
  if (!isRecord(raw)) fail('Ledger state must be an object')
  if (raw.schemaVersion !== LEDGER_SCHEMA_VERSION) {
    throw new LedgerValidationError(
      'unsupported-version',
      'Unsupported ledger schema version',
    )
  }
  if (!Array.isArray(raw.transactions)) fail('Transactions must be an array')
  if (!Array.isArray(raw.customCategories)) {
    fail('Custom categories must be an array')
  }
  if (!Array.isArray(raw.recurringRules)) fail('Recurring rules must be an array')
  if (raw.lastRecurringRun !== null && !isIsoDate(raw.lastRecurringRun)) {
    fail('Last recurring run date is invalid')
  }
  if (!isTimestamp(raw.updatedAt)) fail('Ledger updated date is invalid')

  return {
    schemaVersion: LEDGER_SCHEMA_VERSION,
    transactions: raw.transactions.map(parseTransaction),
    customCategories: raw.customCategories.map(parseCategory),
    recurringRules: raw.recurringRules.map(parseRecurringRule),
    lastRecurringRun: raw.lastRecurringRun,
    updatedAt: raw.updatedAt,
  }
}
