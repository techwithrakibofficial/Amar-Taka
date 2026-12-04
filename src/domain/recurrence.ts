import type {
  LedgerState,
  RecurrenceFrequency,
  Transaction,
} from './types'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function parts(date: string): { year: number; month: number; day: number } {
  const [year, month, day] = date.split('-').map(Number)
  return { year, month, day }
}

function format(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/**
 * Advances a calendar date by one recurrence step.
 * Monthly/yearly steps clamp to the last valid day (31 Jan → 28/29 Feb).
 */
export function advanceDate(
  date: string,
  frequency: RecurrenceFrequency,
): string {
  if (frequency === 'none') return date

  const { year, month, day } = parts(date)

  if (frequency === 'daily' || frequency === 'weekly') {
    const step = frequency === 'daily' ? 1 : 7
    const next = new Date(Date.UTC(year, month - 1, day + step))
    return format(
      next.getUTCFullYear(),
      next.getUTCMonth() + 1,
      next.getUTCDate(),
    )
  }

  if (frequency === 'monthly') {
    const index = year * 12 + (month - 1) + 1
    const nextYear = Math.floor(index / 12)
    const nextMonth = (index % 12) + 1
    return format(
      nextYear,
      nextMonth,
      Math.min(day, daysInMonth(nextYear, nextMonth)),
    )
  }

  const nextYear = year + 1
  return format(
    nextYear,
    month,
    Math.min(day, daysInMonth(nextYear, month)),
  )
}

export interface MaterializeResult {
  state: LedgerState
  generated: number
}

/**
 * Materialises every due recurring occurrence exactly once.
 *
 * Rules carry a `nextDate` cursor, so deleting a generated transaction does
 * not make it reappear on the next launch. Existing rule/date pairs are also
 * skipped defensively before insertion.
 */
export function materializeRecurring(
  state: LedgerState,
  today: string,
  now = new Date().toISOString(),
): MaterializeResult {
  let generated = 0
  const transactions = [...state.transactions]
  const seen = new Set(
    transactions.map(
      (transaction) =>
        `${transaction.recurringRuleId ?? ''}|${transaction.date}`,
    ),
  )
  const ids = new Set(transactions.map((transaction) => transaction.id))

  const recurringRules = state.recurringRules.map((rule) => {
    if (!rule.active || rule.nextDate > today) return rule

    let nextDate = rule.nextDate
    let guard = 0

    while (nextDate <= today && guard < 3660) {
      const key = `${rule.id}|${nextDate}`
      if (!seen.has(key)) {
        let id = `rec-${rule.id}-${nextDate}`
        let suffix = 1
        while (ids.has(id)) {
          id = `rec-${rule.id}-${nextDate}-${suffix}`
          suffix += 1
        }

        const occurrence: Transaction = {
          id,
          type: rule.type,
          amount: rule.amount,
          categoryId: rule.categoryId,
          date: nextDate,
          note: rule.note,
          recurrence: 'none',
          recurringRuleId: rule.id,
          createdAt: now,
          updatedAt: now,
        }
        transactions.push(occurrence)
        ids.add(id)
        seen.add(key)
        generated += 1
      }

      nextDate = advanceDate(nextDate, rule.frequency)
      guard += 1
    }

    return {
      ...rule,
      nextDate,
      updatedAt: generated > 0 ? now : rule.updatedAt,
    }
  })

  return {
    generated,
    state: {
      ...state,
      transactions,
      recurringRules,
      lastRecurringRun: today,
      updatedAt: generated > 0 ? now : state.updatedAt,
    },
  }
}
