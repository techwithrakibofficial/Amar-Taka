import { allCategories, categoryById } from '../domain/categories'
import { roundMoney } from '../domain/money'
import {
  isIsoDate,
  isNonEmptyString,
  isRecord,
  isTimestamp,
  LedgerValidationError,
} from '../domain/validation'
import { parseAmountInput } from '../domain/money'
import {
  LEDGER_SCHEMA_VERSION,
  type Category,
  type LedgerState,
  type RecurringRule,
  type Transaction,
} from '../domain/types'
import {
  parseCategory,
  parseRecurringRule,
  parseTransaction,
} from './schema'

export const BACKUP_APP = 'amar-taka'
export const BACKUP_SCHEMA_VERSION = 1 as const

export interface BackupPayload {
  app: typeof BACKUP_APP
  schemaVersion: typeof BACKUP_SCHEMA_VERSION
  exportedAt: string
  transactions: Transaction[]
  customCategories: Category[]
  recurringRules: RecurringRule[]
  lastRecurringRun: string | null
}

export interface BackupMergeSummary {
  addedTransactions: number
  duplicateTransactions: number
  addedCategories: number
  duplicateCategories: number
  addedRules: number
  duplicateRules: number
}

function failCsv(message: string): never {
  throw new LedgerValidationError('invalid-csv', message)
}

export function buildBackupPayload(
  state: LedgerState,
  exportedAt = new Date().toISOString(),
): BackupPayload {
  return {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt,
    transactions: state.transactions.map((transaction) => ({ ...transaction })),
    customCategories: state.customCategories.map((category) => ({ ...category })),
    recurringRules: state.recurringRules.map((rule) => ({ ...rule })),
    lastRecurringRun: state.lastRecurringRun,
  }
}

export function exportBackupJson(
  state: LedgerState,
  exportedAt = new Date().toISOString(),
): string {
  return JSON.stringify(buildBackupPayload(state, exportedAt), null, 2)
}

export function parseBackupJson(text: string): BackupPayload {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new LedgerValidationError('invalid-json', 'Backup is not valid JSON')
  }

  if (!isRecord(raw)) {
    throw new LedgerValidationError(
      'invalid-schema',
      'Backup root must be an object',
    )
  }

  if (
    typeof raw.schemaVersion === 'number' &&
    raw.schemaVersion !== BACKUP_SCHEMA_VERSION
  ) {
    throw new LedgerValidationError(
      'unsupported-version',
      `Unsupported backup version ${raw.schemaVersion}`,
    )
  }

  if (raw.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new LedgerValidationError(
      'invalid-schema',
      'Backup schema version is missing',
    )
  }

  if (raw.app !== BACKUP_APP) {
    throw new LedgerValidationError(
      'invalid-schema',
      'Backup was not created by Amar Taka',
    )
  }

  if (!isTimestamp(raw.exportedAt)) {
    throw new LedgerValidationError('invalid-schema', 'Backup export date is invalid')
  }

  if (!Array.isArray(raw.transactions)) {
    throw new LedgerValidationError('invalid-schema', 'Backup transactions are missing')
  }
  if (!Array.isArray(raw.customCategories)) {
    throw new LedgerValidationError('invalid-schema', 'Backup categories are missing')
  }
  if (!Array.isArray(raw.recurringRules)) {
    throw new LedgerValidationError('invalid-schema', 'Backup recurring rules are missing')
  }
  if (raw.lastRecurringRun !== null && !isIsoDate(raw.lastRecurringRun)) {
    throw new LedgerValidationError('invalid-schema', 'Backup recurring cursor is invalid')
  }

  return {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: raw.exportedAt,
    transactions: raw.transactions.map(parseTransaction),
    customCategories: raw.customCategories.map(parseCategory),
    recurringRules: raw.recurringRules.map(parseRecurringRule),
    lastRecurringRun: raw.lastRecurringRun,
  }
}

export const CSV_COLUMNS = [
  'recordType',
  'id',
  'type',
  'amount',
  'categoryId',
  'categoryNameEn',
  'categoryNameBn',
  'categoryType',
  'color',
  'date',
  'note',
  'recurrence',
  'recurringRuleId',
  'createdAt',
  'updatedAt',
  'frequency',
  'startDate',
  'nextDate',
  'active',
] as const

type CsvColumn = (typeof CSV_COLUMNS)[number]
type CsvRecord = Partial<Record<CsvColumn, string>>

function csvCell(value: unknown): string {
  if (value === undefined || value === null) return ''
  const text = String(value)
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function csvLine(record: CsvRecord): string {
  return CSV_COLUMNS.map((column) => csvCell(record[column])).join(',')
}

export function exportBackupCsv(state: LedgerState): string {
  const categories = allCategories(state.customCategories)
  const lines = [CSV_COLUMNS.join(',')]

  for (const category of state.customCategories) {
    lines.push(
      csvLine({
        recordType: 'category',
        id: category.id,
        categoryNameEn: category.nameEn,
        categoryNameBn: category.nameBn,
        categoryType: category.type,
        color: category.color,
      }),
    )
  }

  for (const rule of state.recurringRules) {
    const category = categoryById(categories, rule.categoryId)
    lines.push(
      csvLine({
        recordType: 'recurringRule',
        id: rule.id,
        type: rule.type,
        amount: rule.amount.toFixed(2),
        categoryId: rule.categoryId,
        categoryNameEn: category.nameEn,
        categoryNameBn: category.nameBn,
        categoryType: category.type,
        color: category.color,
        note: rule.note,
        createdAt: rule.createdAt,
        updatedAt: rule.updatedAt,
        frequency: rule.frequency,
        startDate: rule.startDate,
        nextDate: rule.nextDate,
        active: rule.active ? 'true' : 'false',
      }),
    )
  }

  for (const transaction of state.transactions) {
    const category = categoryById(categories, transaction.categoryId)
    lines.push(
      csvLine({
        recordType: 'transaction',
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount.toFixed(2),
        categoryId: transaction.categoryId,
        categoryNameEn: category.nameEn,
        categoryNameBn: category.nameBn,
        categoryType: category.type,
        color: category.color,
        date: transaction.date,
        note: transaction.note,
        recurrence: transaction.recurrence,
        recurringRuleId: transaction.recurringRuleId,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      }),
    )
  }

  return `${lines.join('\r\n')}\r\n`
}

/** RFC 4180-compatible CSV reader. */
function readCsvRows(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  let index = 0
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text

  while (index < input.length) {
    const char = input[index]

    if (inQuotes) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          field += '"'
          index += 2
          continue
        }
        inQuotes = false
        index += 1
        continue
      }
      field += char
      index += 1
      continue
    }

    if (char === '"') {
      inQuotes = true
      index += 1
      continue
    }

    if (char === ',') {
      row.push(field)
      field = ''
      index += 1
      continue
    }

    if (char === '\n' || char === '\r') {
      if (char === '\r' && input[index + 1] === '\n') index += 1
      row.push(field)
      field = ''
      if (row.some((cell) => cell.trim() !== '')) rows.push(row)
      row = []
      index += 1
      continue
    }

    field += char
    index += 1
  }

  if (inQuotes) failCsv('CSV contains an unterminated quoted field')
  if (field !== '' || row.length > 0) {
    row.push(field)
    if (row.some((cell) => cell.trim() !== '')) rows.push(row)
  }

  return rows
}

export function parseBackupCsv(text: string): BackupPayload {
  const rows = readCsvRows(text)
  if (rows.length === 0) failCsv('CSV is empty')

  const header = rows[0].map((cell) => cell.trim())
  const headerIndex = new Map<string, number>()

  for (const [index, column] of header.entries()) {
    if (headerIndex.has(column)) failCsv(`Duplicate CSV column: ${column}`)
    headerIndex.set(column, index)
  }

  for (const column of CSV_COLUMNS) {
    if (!headerIndex.has(column)) failCsv(`Missing CSV column: ${column}`)
  }

  const cell = (row: string[], column: CsvColumn): string => {
    const index = headerIndex.get(column)
    return index === undefined ? '' : (row[index] ?? '')
  }

  const transactions: Transaction[] = []
  const customCategories: Category[] = []
  const recurringRules: RecurringRule[] = []

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]
    const recordType = cell(row, 'recordType').trim()

    try {
      if (recordType === 'transaction') {
        const amount = parseAmountInput(cell(row, 'amount'))
        if (amount === null) failCsv(`Invalid amount on CSV row ${rowIndex + 1}`)
        const ruleId = cell(row, 'recurringRuleId').trim()

        transactions.push(
          parseTransaction({
            id: cell(row, 'id'),
            type: cell(row, 'type'),
            amount,
            categoryId: cell(row, 'categoryId'),
            date: cell(row, 'date'),
            note: cell(row, 'note'),
            recurrence: cell(row, 'recurrence'),
            ...(ruleId ? { recurringRuleId: ruleId } : {}),
            createdAt: cell(row, 'createdAt'),
            updatedAt: cell(row, 'updatedAt'),
          }),
        )
        continue
      }

      if (recordType === 'category') {
        customCategories.push(
          parseCategory({
            id: cell(row, 'id'),
            nameEn: cell(row, 'categoryNameEn'),
            nameBn: cell(row, 'categoryNameBn'),
            type: cell(row, 'categoryType'),
            color: cell(row, 'color'),
            custom: true,
          }),
        )
        continue
      }

      if (recordType === 'recurringRule') {
        const amount = parseAmountInput(cell(row, 'amount'))
        if (amount === null) failCsv(`Invalid amount on CSV row ${rowIndex + 1}`)
        const active = cell(row, 'active').trim()

        recurringRules.push(
          parseRecurringRule({
            id: cell(row, 'id'),
            type: cell(row, 'type'),
            amount,
            categoryId: cell(row, 'categoryId'),
            note: cell(row, 'note'),
            frequency: cell(row, 'frequency'),
            startDate: cell(row, 'startDate'),
            nextDate: cell(row, 'nextDate'),
            active: active === 'true' ? true : active === 'false' ? false : active,
            createdAt: cell(row, 'createdAt'),
            updatedAt: cell(row, 'updatedAt'),
          }),
        )
        continue
      }

      failCsv(`Unknown record type on CSV row ${rowIndex + 1}`)
    } catch (error) {
      if (error instanceof LedgerValidationError && error.code === 'invalid-schema') {
        throw new LedgerValidationError(
          'invalid-csv',
          `Invalid CSV record on row ${rowIndex + 1}: ${error.message}`,
        )
      }
      throw error
    }
  }

  if (
    transactions.length === 0 &&
    customCategories.length === 0 &&
    recurringRules.length === 0
  ) {
    throw new LedgerValidationError('invalid-schema', 'Backup contains no records')
  }

  return {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    transactions,
    customCategories,
    recurringRules,
    lastRecurringRun: null,
  }
}

export function parseBackupFile(text: string, fileName?: string): BackupPayload {
  const lower = fileName?.toLowerCase() ?? ''

  if (lower.endsWith('.json')) return parseBackupJson(text)
  if (lower.endsWith('.csv')) return parseBackupCsv(text)

  try {
    return parseBackupJson(text)
  } catch (error) {
    if (
      error instanceof LedgerValidationError &&
      error.code === 'invalid-json'
    ) {
      return parseBackupCsv(text)
    }
    throw error
  }
}

function transactionFingerprint(transaction: Transaction): string {
  return [
    transaction.type,
    transaction.date,
    transaction.amount.toFixed(2),
    transaction.categoryId,
    transaction.note.trim().toLocaleLowerCase(),
  ].join('|')
}

function ruleFingerprint(rule: RecurringRule): string {
  return [
    rule.type,
    rule.amount.toFixed(2),
    rule.categoryId,
    rule.frequency,
    rule.startDate,
    rule.note.trim().toLocaleLowerCase(),
  ].join('|')
}

function categoryNameKey(category: Category): string {
  return [
    category.nameEn.trim().toLocaleLowerCase(),
    category.nameBn.trim().toLocaleLowerCase(),
    category.type,
  ].join('|')
}

/**
 * Merges a validated backup into the current state without creating duplicate
 * transactions, categories or recurring schedules.
 */
export function mergeBackup(
  current: LedgerState,
  incoming: BackupPayload,
  now = new Date().toISOString(),
): { state: LedgerState; summary: BackupMergeSummary } {
  const existingCategories = allCategories(current.customCategories)
  const builtInIds = new Set(existingCategories.filter((c) => !c.custom).map((c) => c.id))
  const categoriesById = new Map(existingCategories.map((c) => [c.id, c]))
  const categoriesByName = new Map(
    existingCategories.map((c) => [categoryNameKey(c), c]),
  )
  const categoryIdMap = new Map<string, string>()
  const customCategories = [...current.customCategories]

  const summary: BackupMergeSummary = {
    addedTransactions: 0,
    duplicateTransactions: 0,
    addedCategories: 0,
    duplicateCategories: 0,
    addedRules: 0,
    duplicateRules: 0,
  }

  for (const category of incoming.customCategories) {
    const byId = categoriesById.get(category.id)
    if (byId) {
      categoryIdMap.set(category.id, byId.id)
      summary.duplicateCategories += 1
      continue
    }

    if (builtInIds.has(category.id)) {
      categoryIdMap.set(category.id, category.id)
      summary.duplicateCategories += 1
      continue
    }

    const byName = categoriesByName.get(categoryNameKey(category))
    if (byName) {
      categoryIdMap.set(category.id, byName.id)
      summary.duplicateCategories += 1
      continue
    }

    const added = { ...category, custom: true }
    customCategories.push(added)
    categoriesById.set(added.id, added)
    categoriesByName.set(categoryNameKey(added), added)
    categoryIdMap.set(category.id, added.id)
    summary.addedCategories += 1
  }

  const remapCategory = (id: string): string => categoryIdMap.get(id) ?? id

  const transactionIds = new Set(current.transactions.map((t) => t.id))
  const transactionFingerprints = new Set(
    current.transactions.map(transactionFingerprint),
  )
  const transactions = [...current.transactions]

  for (const incomingTransaction of incoming.transactions) {
    const transaction: Transaction = {
      ...incomingTransaction,
      categoryId: remapCategory(incomingTransaction.categoryId),
    }
    const fingerprint = transactionFingerprint(transaction)

    if (transactionIds.has(transaction.id) || transactionFingerprints.has(fingerprint)) {
      summary.duplicateTransactions += 1
      continue
    }

    transactions.push(transaction)
    transactionIds.add(transaction.id)
    transactionFingerprints.add(fingerprint)
    summary.addedTransactions += 1
  }

  const ruleIds = new Set(current.recurringRules.map((rule) => rule.id))
  const ruleFingerprints = new Set(current.recurringRules.map(ruleFingerprint))
  const recurringRules = [...current.recurringRules]

  for (const incomingRule of incoming.recurringRules) {
    const rule: RecurringRule = {
      ...incomingRule,
      categoryId: remapCategory(incomingRule.categoryId),
    }
    const fingerprint = ruleFingerprint(rule)

    if (ruleIds.has(rule.id) || ruleFingerprints.has(fingerprint)) {
      summary.duplicateRules += 1
      continue
    }

    recurringRules.push(rule)
    ruleIds.add(rule.id)
    ruleFingerprints.add(fingerprint)
    summary.addedRules += 1
  }

  const lastRecurringRun =
    current.lastRecurringRun && incoming.lastRecurringRun
      ? current.lastRecurringRun > incoming.lastRecurringRun
        ? current.lastRecurringRun
        : incoming.lastRecurringRun
      : (current.lastRecurringRun ?? incoming.lastRecurringRun)

  return {
    summary,
    state: {
      schemaVersion: LEDGER_SCHEMA_VERSION,
      transactions,
      customCategories,
      recurringRules,
      lastRecurringRun,
      updatedAt: now,
    },
  }
}

/** Exposed for the Settings preview and tests. */
export function backupRecordCount(payload: BackupPayload): number {
  return (
    payload.transactions.length +
    payload.customCategories.length +
    payload.recurringRules.length
  )
}

export function normalizeExportedAmount(value: number): number {
  return roundMoney(value)
}

export function isValidBackupName(name: string): boolean {
  return isNonEmptyString(name, 120)
}
