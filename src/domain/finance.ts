import { categoryById } from './categories'
import { fromPaisa, roundMoney, toPaisa } from './money'
import type {
  Category,
  LedgerFilters,
  Transaction,
  TransactionType,
} from './types'

export interface FinancialSummary {
  income: number
  expense: number
  balance: number
  savings: number
  count: number
}

export interface CategoryBreakdown {
  category: Category
  total: number
  percentage: number
  count: number
}

const EMPTY_SUMMARY: FinancialSummary = {
  income: 0,
  expense: 0,
  balance: 0,
  savings: 0,
  count: 0,
}

export function transactionMonth(date: string): string {
  return date.slice(0, 7)
}

export function currentMonthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function todayIso(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}

/** Exact integer-paisa arithmetic keeps summaries free of floating drift. */
export function calculateTotals(transactions: Transaction[]): FinancialSummary {
  let incomePaisa = 0
  let expensePaisa = 0
  let count = 0

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      incomePaisa += toPaisa(transaction.amount)
    } else {
      expensePaisa += toPaisa(transaction.amount)
    }
    count += 1
  }

  const income = fromPaisa(incomePaisa)
  const expense = fromPaisa(expensePaisa)
  const balance = fromPaisa(incomePaisa - expensePaisa)

  return {
    income,
    expense,
    balance,
    savings: balance,
    count,
  }
}

export function calculateMonthlySummary(
  transactions: Transaction[],
  monthKey: string,
): FinancialSummary {
  return calculateTotals(
    transactions.filter((transaction) => transactionMonth(transaction.date) === monthKey),
  )
}

export function sortTransactions(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1
    return b.id.localeCompare(a.id)
  })
}

export function filterTransactions(
  transactions: Transaction[],
  filters: LedgerFilters,
  categories: Category[],
): Transaction[] {
  const query = filters.query.trim().toLocaleLowerCase()

  const filtered = transactions.filter((transaction) => {
    if (filters.type !== 'all' && transaction.type !== filters.type) {
      return false
    }

    if (
      filters.categoryId !== 'all' &&
      transaction.categoryId !== filters.categoryId
    ) {
      return false
    }

    if (filters.from && transaction.date < filters.from) return false
    if (filters.to && transaction.date > filters.to) return false

    if (query) {
      const category = categoryById(categories, transaction.categoryId)
      const haystack = [
        transaction.note,
        category.nameEn,
        category.nameBn,
        transaction.amount.toFixed(2),
      ]
        .join(' ')
        .toLocaleLowerCase()
      if (!haystack.includes(query)) return false
    }

    return true
  })

  return sortTransactions(filtered)
}

export function categoryBreakdown(
  transactions: Transaction[],
  type: TransactionType,
  categories: Category[],
  monthKey?: string,
): CategoryBreakdown[] {
  const buckets = new Map<string, { paisa: number; count: number }>()
  let totalPaisa = 0

  for (const transaction of transactions) {
    if (transaction.type !== type) continue
    if (monthKey && transactionMonth(transaction.date) !== monthKey) continue

    const paisa = toPaisa(transaction.amount)
    const bucket = buckets.get(transaction.categoryId) ?? { paisa: 0, count: 0 }
    bucket.paisa += paisa
    bucket.count += 1
    buckets.set(transaction.categoryId, bucket)
    totalPaisa += paisa
  }

  return [...buckets.entries()]
    .map(([categoryId, bucket]) => ({
      category: categoryById(categories, categoryId),
      total: fromPaisa(bucket.paisa),
      percentage:
        totalPaisa === 0
          ? 0
          : roundMoney((bucket.paisa / totalPaisa) * 100),
      count: bucket.count,
    }))
    .sort((a, b) => b.total - a.total)
}

export interface MonthlyPoint {
  monthKey: string
  summary: FinancialSummary
}

/** Returns oldest-to-newest monthly totals for the mini trend chart. */
export function monthlyTrend(
  transactions: Transaction[],
  months = 6,
  now = new Date(),
): MonthlyPoint[] {
  const points: MonthlyPoint[] = []

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const monthKey = currentMonthKey(date)
    points.push({
      monthKey,
      summary: calculateMonthlySummary(transactions, monthKey),
    })
  }

  return points
}

export function monthlyAverageExpense(
  transactions: Transaction[],
  monthKey: string,
): number {
  const expenses = transactions.filter(
    (transaction) =>
      transaction.type === 'expense' &&
      transactionMonth(transaction.date) === monthKey,
  )
  if (expenses.length === 0) return 0
  return fromPaisa(
    expenses.reduce((paisa, item) => paisa + toPaisa(item.amount), 0) /
      expenses.length,
  )
}

export { EMPTY_SUMMARY }
