import { describe, expect, it } from 'vitest'
import { DEFAULT_CATEGORIES, allCategories } from '../domain/categories'
import {
  calculateMonthlySummary,
  calculateTotals,
  categoryBreakdown,
  currentMonthKey,
  filterTransactions,
  monthlyAverageExpense,
  monthlyTrend,
  sortTransactions,
  todayIso,
  transactionMonth,
} from '../domain/finance'
import { parseAmountInput, roundMoney } from '../domain/money'
import { advanceDate, materializeRecurring } from '../domain/recurrence'
import type {
  LedgerState,
  RecurrenceFrequency,
  Transaction,
} from '../domain/types'

const categories = allCategories([])

function transaction(
  partial: Partial<Transaction> & Pick<Transaction, 'id' | 'amount' | 'date'>,
): Transaction {
  return {
    id: partial.id,
    type: partial.type ?? 'expense',
    amount: partial.amount,
    categoryId: partial.categoryId ?? 'food',
    date: partial.date,
    note: partial.note ?? '',
    recurrence: partial.recurrence ?? 'none',
    createdAt: partial.createdAt ?? '2026-12-01T10:00:00.000Z',
    updatedAt: partial.updatedAt ?? '2026-12-01T10:00:00.000Z',
    ...(partial.recurringRuleId
      ? { recurringRuleId: partial.recurringRuleId }
      : {}),
  }
}

describe('money input and rounding', () => {
  it('rounds BDT values to two decimals', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3)
    expect(roundMoney(12.345)).toBe(12.35)
    expect(roundMoney(Number.NaN)).toBe(0)
  })

  it('accepts Bangla digits, commas and the taka symbol', () => {
    expect(parseAmountInput('৳ ১,২৩৪.৫০')).toBe(1234.5)
    expect(parseAmountInput('1,234.50')).toBe(1234.5)
    expect(parseAmountInput('.75')).toBe(0.75)
  })

  it('rejects zero, negative, >2 decimals and junk amounts', () => {
    expect(parseAmountInput('0')).toBeNull()
    expect(parseAmountInput('-10')).toBeNull()
    expect(parseAmountInput('10.999')).toBeNull()
    expect(parseAmountInput('abc')).toBeNull()
  })
})

describe('financial summaries', () => {
  it('sums using integer paisa without floating-point drift', () => {
    const totals = calculateTotals([
      transaction({ id: '1', type: 'income', amount: 0.1, date: '2026-12-01' }),
      transaction({ id: '2', type: 'income', amount: 0.2, date: '2026-12-02' }),
      transaction({ id: '3', type: 'expense', amount: 0.3, date: '2026-12-03' }),
    ])

    expect(totals.income).toBe(0.3)
    expect(totals.expense).toBe(0.3)
    expect(totals.balance).toBe(0)
    expect(totals.savings).toBe(0)
    expect(totals.count).toBe(3)
  })

  it('calculates income, expense and net for the requested month only', () => {
    const rows = [
      transaction({ id: '1', type: 'income', amount: 5000, date: '2026-12-01' }),
      transaction({ id: '2', type: 'expense', amount: 1250.5, date: '2026-12-04' }),
      transaction({ id: '3', type: 'income', amount: 999, date: '2026-11-30' }),
    ]

    expect(calculateMonthlySummary(rows, '2026-12')).toMatchObject({
      income: 5000,
      expense: 1250.5,
      balance: 3749.5,
      count: 2,
    })
    expect(transactionMonth('2026-01-09')).toBe('2026-01')
    expect(currentMonthKey(new Date(2026, 11, 4))).toBe('2026-12')
    expect(todayIso(new Date(2026, 11, 4))).toBe('2026-12-04')
  })

  it('computes average monthly expense and a six-month trend', () => {
    const rows = [
      transaction({ id: '1', type: 'expense', amount: 100, date: '2026-12-01' }),
      transaction({ id: '2', type: 'expense', amount: 300, date: '2026-12-02' }),
      transaction({ id: '3', type: 'income', amount: 500, date: '2026-10-02' }),
    ]

    expect(monthlyAverageExpense(rows, '2026-12')).toBe(200)

    const trend = monthlyTrend(rows, 6, new Date(2026, 11, 4))
    expect(trend.map((point) => point.monthKey)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ])
    expect(trend.at(-1)?.summary.expense).toBe(400)
    expect(trend[3].summary.income).toBe(500)
  })
})

describe('filtering and category breakdown', () => {
  const rows = [
    transaction({
      id: '1',
      type: 'expense',
      amount: 250,
      categoryId: 'food',
      date: '2026-12-02',
      note: 'Lunch with team',
    }),
    transaction({
      id: '2',
      type: 'expense',
      amount: 1200,
      categoryId: 'transport',
      date: '2026-12-05',
      note: 'Bus pass',
    }),
    transaction({
      id: '3',
      type: 'income',
      amount: 20000,
      categoryId: 'salary',
      date: '2026-11-30',
      note: 'November salary',
    }),
    transaction({
      id: '4',
      type: 'expense',
      amount: 300,
      categoryId: 'food',
      date: '2026-12-09',
      note: 'খাবারের বাজার',
    }),
  ]

  it('searches notes, category names and amounts', () => {
    const byNote = filterTransactions(
      rows,
      { query: 'lunch', type: 'all', categoryId: 'all', from: '', to: '' },
      categories,
    )
    expect(byNote.map((row) => row.id)).toEqual(['1'])

    const byBanglaCategory = filterTransactions(
      rows,
      { query: 'খাবার', type: 'all', categoryId: 'all', from: '', to: '' },
      categories,
    )
    expect(byBanglaCategory.map((row) => row.id)).toEqual(['4', '1'])
  })

  it('combines type, category and inclusive date filters', () => {
    const filtered = filterTransactions(
      rows,
      {
        query: '',
        type: 'expense',
        categoryId: 'food',
        from: '2026-12-03',
        to: '2026-12-31',
      },
      categories,
    )
    expect(filtered.map((row) => row.id)).toEqual(['4'])

    const all = filterTransactions(
      rows,
      { query: '', type: 'all', categoryId: 'all', from: '', to: '' },
      categories,
    )
    expect(all.map((row) => row.id)).toEqual(['4', '2', '1', '3'])
  })

  it('sorts newest first by date then creation time', () => {
    const sorted = sortTransactions([
      transaction({
        id: 'a',
        amount: 1,
        date: '2026-12-01',
        createdAt: '2026-12-01T08:00:00.000Z',
      }),
      transaction({
        id: 'b',
        amount: 1,
        date: '2026-12-01',
        createdAt: '2026-12-01T09:00:00.000Z',
      }),
      transaction({
        id: 'c',
        amount: 1,
        date: '2026-12-03',
        createdAt: '2026-12-03T09:00:00.000Z',
      }),
    ])
    expect(sorted.map((row) => row.id)).toEqual(['c', 'b', 'a'])
  })

  it('groups categories, sorts totals and calculates percentages', () => {
    const breakdown = categoryBreakdown(rows, 'expense', categories, '2026-12')
    expect(breakdown).toHaveLength(2)
    expect(breakdown[0].category.id).toBe('transport')
    expect(breakdown[0].total).toBe(1200)
    expect(breakdown[0].percentage).toBe(68.57)
    expect(breakdown[1].category.id).toBe('food')
    expect(breakdown[1].total).toBe(550)
    expect(breakdown[1].count).toBe(2)
    expect(
      breakdown.reduce((sum, item) => sum + item.percentage, 0),
    ).toBeCloseTo(100, 1)
  })
})

describe('recurring dates', () => {
  const advance = (date: string, frequency: RecurrenceFrequency) =>
    advanceDate(date, frequency)

  it('advances daily and weekly dates across month boundaries', () => {
    expect(advance('2026-12-31', 'daily')).toBe('2027-01-01')
    expect(advance('2026-12-28', 'weekly')).toBe('2027-01-04')
  })

  it('clamps monthly and yearly dates to real calendar days', () => {
    expect(advance('2026-01-31', 'monthly')).toBe('2026-02-28')
    expect(advance('2024-01-31', 'monthly')).toBe('2024-02-29')
    expect(advance('2024-02-29', 'yearly')).toBe('2025-02-28')
    expect(advance('2026-12-15', 'yearly')).toBe('2027-12-15')
  })
})

function recurringState(): LedgerState {
  return {
    schemaVersion: 1,
    transactions: [],
    customCategories: [],
    recurringRules: [
      {
        id: 'rule-1',
        type: 'expense',
        amount: 500,
        categoryId: 'rent',
        note: 'House rent',
        frequency: 'monthly',
        startDate: '2026-01-01',
        nextDate: '2026-01-01',
        active: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    lastRecurringRun: null,
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('recurring materialisation', () => {
  it('creates every due occurrence once and advances the cursor', () => {
    const first = materializeRecurring(
      recurringState(),
      '2026-03-15',
      '2026-03-15T09:00:00.000Z',
    )
    expect(first.generated).toBe(3)
    expect(first.state.transactions.map((row) => row.date)).toEqual([
      '2026-01-01',
      '2026-02-01',
      '2026-03-01',
    ])
    expect(first.state.recurringRules[0].nextDate).toBe('2026-04-01')

    const second = materializeRecurring(
      first.state,
      '2026-03-15',
      '2026-03-15T10:00:00.000Z',
    )
    expect(second.generated).toBe(0)
    expect(second.state.transactions).toHaveLength(3)
  })

  it('does not recreate a deleted occurrence after the cursor advanced', () => {
    const first = materializeRecurring(recurringState(), '2026-03-15')
    const afterDelete = {
      ...first.state,
      transactions: first.state.transactions.filter(
        (row) => row.date !== '2026-02-01',
      ),
    }
    const second = materializeRecurring(afterDelete, '2026-03-20')
    expect(second.generated).toBe(0)
    expect(second.state.transactions).toHaveLength(2)
  })

  it('skips paused rules and existing rule/date pairs', () => {
    const paused = recurringState()
    paused.recurringRules[0].active = false
    expect(materializeRecurring(paused, '2026-03-15').generated).toBe(0)

    const state = recurringState()
    state.transactions.push({
      id: 'existing',
      type: 'expense',
      amount: 500,
      categoryId: 'rent',
      date: '2026-01-01',
      note: 'House rent',
      recurrence: 'none',
      recurringRuleId: 'rule-1',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    })
    const result = materializeRecurring(state, '2026-02-15')
    expect(result.generated).toBe(1)
    expect(result.state.recurringRules[0].nextDate).toBe('2026-03-01')
  })
})

describe('default categories', () => {
  it('provides stable built-in categories for both languages', () => {
    expect(DEFAULT_CATEGORIES.every((category) => !category.custom)).toBe(true)
    expect(DEFAULT_CATEGORIES.some((category) => category.id === 'salary')).toBe(true)
    expect(DEFAULT_CATEGORIES.some((category) => category.id === 'food')).toBe(true)
    expect(categories).toHaveLength(DEFAULT_CATEGORIES.length)
  })
})
