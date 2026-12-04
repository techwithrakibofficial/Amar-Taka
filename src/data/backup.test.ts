import { describe, expect, it } from 'vitest'
import {
  CSV_COLUMNS,
  buildBackupPayload,
  exportBackupCsv,
  exportBackupJson,
  mergeBackup,
  parseBackupCsv,
  parseBackupFile,
  parseBackupJson,
  type BackupPayload,
} from '../data/backup'
import { LedgerValidationError } from '../domain/validation'
import type { Category, LedgerState, RecurringRule, Transaction } from '../domain/types'

const now = '2026-12-04T10:00:00.000Z'

const customCategory: Category = {
  id: 'cat-coffee',
  nameEn: 'Coffee',
  nameBn: 'কফি',
  type: 'expense',
  color: '#4BE3B0',
  custom: true,
}

const transaction: Transaction = {
  id: 'txn-1',
  type: 'expense',
  amount: 120.5,
  categoryId: 'cat-coffee',
  date: '2026-12-04',
  note: 'Morning coffee',
  recurrence: 'monthly',
  recurringRuleId: 'rule-1',
  createdAt: now,
  updatedAt: now,
}

const rule: RecurringRule = {
  id: 'rule-1',
  type: 'expense',
  amount: 120.5,
  categoryId: 'cat-coffee',
  note: 'Morning coffee',
  frequency: 'monthly',
  startDate: '2026-12-04',
  nextDate: '2027-01-04',
  active: true,
  createdAt: now,
  updatedAt: now,
}

function stateFixture(): LedgerState {
  return {
    schemaVersion: 1,
    transactions: [transaction],
    customCategories: [customCategory],
    recurringRules: [rule],
    lastRecurringRun: null,
    updatedAt: now,
  }
}

function expectValidationError(
  callback: () => unknown,
  code: LedgerValidationError['code'],
) {
  try {
    callback()
    throw new Error('Expected validation to fail')
  } catch (error) {
    expect(error).toBeInstanceOf(LedgerValidationError)
    expect((error as LedgerValidationError).code).toBe(code)
  }
}

describe('JSON backup', () => {
  it('exports and imports every ledger field', () => {
    const state = stateFixture()
    const payload = parseBackupJson(exportBackupJson(state, now))

    expect(payload).toMatchObject({
      app: 'amar-taka',
      schemaVersion: 1,
      exportedAt: now,
      lastRecurringRun: null,
    })
    expect(payload.transactions).toEqual(state.transactions)
    expect(payload.customCategories).toEqual(state.customCategories)
    expect(payload.recurringRules).toEqual(state.recurringRules)
  })

  it('rejects malformed JSON with a clear code', () => {
    expectValidationError(() => parseBackupJson('{ not json'), 'invalid-json')
  })

  it('rejects unsupported versions and foreign payloads', () => {
    expectValidationError(
      () => parseBackupJson(JSON.stringify({ schemaVersion: 99 })),
      'unsupported-version',
    )
    expectValidationError(
      () =>
        parseBackupJson(
          JSON.stringify({
            app: 'other-app',
            schemaVersion: 1,
            exportedAt: now,
            transactions: [],
            customCategories: [],
            recurringRules: [],
            lastRecurringRun: null,
          }),
        ),
      'invalid-schema',
    )
  })

  it('rejects invalid dates, amounts and rule cursors', () => {
    const badAmount = buildBackupPayload(stateFixture(), now)
    badAmount.transactions[0].amount = -5
    expectValidationError(
      () => parseBackupJson(JSON.stringify(badAmount)),
      'invalid-schema',
    )

    const badDate = buildBackupPayload(stateFixture(), now)
    badDate.transactions[0].date = '2026-02-31'
    expectValidationError(
      () => parseBackupJson(JSON.stringify(badDate)),
      'invalid-schema',
    )

    const badCursor = buildBackupPayload(stateFixture(), now)
    badCursor.recurringRules[0].nextDate = '2026-12-01'
    expectValidationError(
      () => parseBackupJson(JSON.stringify(badCursor)),
      'invalid-schema',
    )
  })
})

describe('CSV backup', () => {
  it('round-trips transactions, custom categories and recurring rules', () => {
    const state = stateFixture()
    const csv = exportBackupCsv(state)
    const payload = parseBackupCsv(csv)

    expect(csv.split('\r\n')[0].split(',')).toEqual([...CSV_COLUMNS])
    expect(payload.transactions).toEqual(state.transactions)
    expect(payload.customCategories).toEqual(state.customCategories)
    expect(payload.recurringRules).toEqual(state.recurringRules)
    expect(payload.lastRecurringRun).toBeNull()
  })

  it('escapes and parses commas, quotes and newlines in notes', () => {
    const state = stateFixture()
    state.transactions[0].note = 'Coffee, "extra" shot\nwith a friend'
    const payload = parseBackupCsv(exportBackupCsv(state))
    expect(payload.transactions[0].note).toBe(
      'Coffee, "extra" shot\nwith a friend',
    )
  })

  it('rejects missing columns, bad amounts and unknown record types', () => {
    const state = stateFixture()
    const valid = exportBackupCsv(state)

    expectValidationError(
      () => parseBackupCsv(valid.replace('amount,', 'ammount,')),
      'invalid-csv',
    )
    expectValidationError(
      () =>
        parseBackupCsv(
          `${CSV_COLUMNS.join(',')}\r\ntransaction,t1,expense,abc,food,,,,,2026-12-01,,none,,${now},${now},,,\r\n`,
        ),
      'invalid-csv',
    )
    expectValidationError(
      () =>
        parseBackupCsv(
          `${CSV_COLUMNS.join(',')}\r\nstrange,t1,,,,,,,,,,,,,,,,,\r\n`,
        ),
      'invalid-csv',
    )
    expectValidationError(() => parseBackupCsv(''), 'invalid-csv')
  })

  it('detects the format from the file extension', () => {
    const state = stateFixture()
    const json = exportBackupJson(state, now)
    const csv = exportBackupCsv(state)

    expect(parseBackupFile(json, 'backup.json').transactions).toHaveLength(1)
    expect(parseBackupFile(csv, 'backup.csv').transactions).toHaveLength(1)
  })
})

describe('backup merge and duplicate prevention', () => {
  it('adds new rows, remaps duplicate category names and skips duplicates', () => {
    const current = stateFixture()

    const incomingCategory: Category = {
      id: 'cat-books',
      nameEn: 'Books',
      nameBn: 'বই',
      type: 'expense',
      color: '#A66BFF',
      custom: true,
    }
    const duplicateNameCategory: Category = {
      ...customCategory,
      id: 'cat-coffee-2',
    }

    const incoming: BackupPayload = {
      app: 'amar-taka',
      schemaVersion: 1,
      exportedAt: now,
      transactions: [
        { ...transaction },
        {
          ...transaction,
          id: 'txn-fingerprint-duplicate',
          recurringRuleId: undefined,
        },
        {
          ...transaction,
          id: 'txn-books',
          categoryId: 'cat-books',
          note: 'Book purchase',
          recurrence: 'none',
          recurringRuleId: undefined,
          date: '2026-12-03',
        },
        {
          ...transaction,
          id: 'txn-remapped',
          categoryId: 'cat-coffee-2',
          note: 'Latte',
          recurrence: 'none',
          recurringRuleId: undefined,
          date: '2026-12-02',
          amount: 80,
        },
      ],
      customCategories: [customCategory, duplicateNameCategory, incomingCategory],
      recurringRules: [
        { ...rule },
        {
          ...rule,
          id: 'rule-fingerprint-duplicate',
        },
        {
          ...rule,
          id: 'rule-books',
          categoryId: 'cat-books',
          note: 'Book club',
          startDate: '2026-12-05',
          nextDate: '2027-01-05',
        },
      ],
      lastRecurringRun: '2026-12-03',
    }

    const { state, summary } = mergeBackup(current, incoming, now)

    expect(summary).toEqual({
      addedTransactions: 2,
      duplicateTransactions: 2,
      addedCategories: 1,
      duplicateCategories: 2,
      addedRules: 1,
      duplicateRules: 2,
    })
    expect(state.transactions).toHaveLength(3)
    expect(state.customCategories).toHaveLength(2)
    expect(state.recurringRules).toHaveLength(2)
    expect(
      state.transactions.find((item) => item.id === 'txn-remapped')?.categoryId,
    ).toBe('cat-coffee')
    expect(
      state.transactions.find((item) => item.id === 'txn-books')?.categoryId,
    ).toBe('cat-books')
    expect(state.lastRecurringRun).toBe('2026-12-03')
  })

  it('is idempotent when the same backup is imported twice', () => {
    const current = stateFixture()
    const incoming = parseBackupJson(exportBackupJson(current, now))
    const first = mergeBackup(current, incoming, now).state
    const second = mergeBackup(first, incoming, now)

    expect(second.summary.addedTransactions).toBe(0)
    expect(second.summary.duplicateTransactions).toBe(1)
    expect(second.state.transactions).toHaveLength(1)
  })
})
