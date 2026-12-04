import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { allCategories } from '../domain/categories'
import { currentMonthKey, todayIso } from '../domain/finance'
import { roundMoney } from '../domain/money'
import {
  advanceDate,
  materializeRecurring,
} from '../domain/recurrence'
import type {
  Category,
  CategoryInput,
  LedgerState,
  RecurringRule,
  Transaction,
  TransactionInput,
} from '../domain/types'
import {
  mergeBackup,
  type BackupMergeSummary,
  type BackupPayload,
} from './backup'
import {
  createEmptyLedgerState,
  loadLedgerState,
  saveLedgerState,
} from './ledgerStorage'

function createId(prefix: string): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`
}

function ruleFromInput(
  input: TransactionInput,
  now: string,
): RecurringRule | null {
  if (input.recurrence === 'none') return null
  return {
    id: createId('rule'),
    type: input.type,
    amount: roundMoney(input.amount),
    categoryId: input.categoryId,
    note: input.note,
    frequency: input.recurrence,
    startDate: input.date,
    nextDate: advanceDate(input.date, input.recurrence),
    active: true,
    createdAt: now,
    updatedAt: now,
  }
}

function materializeNow(state: LedgerState): LedgerState {
  return materializeRecurring(state, todayIso()).state
}

export interface LedgerContextValue {
  state: LedgerState
  categories: Category[]
  transactions: Transaction[]
  recurringRules: RecurringRule[]
  currentMonth: string
  addTransaction: (input: TransactionInput) => Transaction
  updateTransaction: (id: string, input: TransactionInput) => void
  deleteTransaction: (id: string) => void
  addCategory: (input: CategoryInput) => Category
  deleteCategory: (id: string) => boolean
  toggleRecurringRule: (id: string) => void
  deleteRecurringRule: (id: string) => void
  importBackup: (payload: BackupPayload) => BackupMergeSummary
  /** Replaces the local state with an already-merged cloud snapshot. */
  adoptLedgerState: (next: LedgerState) => void
  resetLedger: () => void
}

export const LedgerContext = createContext<LedgerContextValue | null>(null)

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LedgerState>(() =>
    materializeNow(loadLedgerState()),
  )

  useEffect(() => {
    saveLedgerState(state)
  }, [state])

  // Catch due recurring entries when the app returns to the foreground.
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== 'visible') return
      setState((current) => {
        const next = materializeRecurring(current, todayIso())
        return next.generated > 0 ? next.state : current
      })
    }

    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])

  const categories = useMemo(
    () => allCategories(state.customCategories),
    [state.customCategories],
  )

  const transactions = useMemo(
    () =>
      [...state.transactions].sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1
        if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1
        return b.id.localeCompare(a.id)
      }),
    [state.transactions],
  )

  const addTransaction = useCallback((input: TransactionInput): Transaction => {
    const now = new Date().toISOString()
    const rule = ruleFromInput(input, now)
    const transaction: Transaction = {
      id: createId('txn'),
      type: input.type,
      amount: roundMoney(input.amount),
      categoryId: input.categoryId,
      date: input.date,
      note: input.note.trim(),
      recurrence: input.recurrence,
      ...(rule ? { recurringRuleId: rule.id } : {}),
      createdAt: now,
      updatedAt: now,
    }

    setState((current) => {
      const next: LedgerState = {
        ...current,
        transactions: [...current.transactions, transaction],
        recurringRules: rule
          ? [...current.recurringRules, rule]
          : current.recurringRules,
        updatedAt: now,
      }
      return rule ? materializeNow(next) : next
    })

    return transaction
  }, [])

  const updateTransaction = useCallback(
    (id: string, input: TransactionInput) => {
      const now = new Date().toISOString()

      setState((current) => {
        const existing = current.transactions.find((item) => item.id === id)
        if (!existing) return current

        let recurringRules = [...current.recurringRules]
        let recurringRuleId = existing.recurringRuleId

        if (existing.recurrence !== 'none' && existing.recurringRuleId) {
          const index = recurringRules.findIndex(
            (rule) => rule.id === existing.recurringRuleId,
          )

          if (input.recurrence === 'none') {
            if (index >= 0) recurringRules.splice(index, 1)
            recurringRuleId = undefined
          } else if (index >= 0) {
            const currentRule = recurringRules[index]
            recurringRules[index] = {
              ...currentRule,
              type: input.type,
              amount: roundMoney(input.amount),
              categoryId: input.categoryId,
              note: input.note.trim(),
              frequency: input.recurrence,
              startDate: input.date,
              nextDate:
                currentRule.frequency === input.recurrence &&
                currentRule.startDate === input.date
                  ? currentRule.nextDate
                  : advanceDate(input.date, input.recurrence),
              updatedAt: now,
            }
          }
        } else if (input.recurrence !== 'none') {
          const rule = ruleFromInput(input, now)
          if (rule) {
            recurringRules.push(rule)
            recurringRuleId = rule.id
          }
        }

        const updated: Transaction = {
          ...existing,
          type: input.type,
          amount: roundMoney(input.amount),
          categoryId: input.categoryId,
          date: input.date,
          note: input.note.trim(),
          recurrence: input.recurrence,
          ...(recurringRuleId ? { recurringRuleId } : {}),
          updatedAt: now,
        }

        const next: LedgerState = {
          ...current,
          transactions: current.transactions.map((item) =>
            item.id === id ? updated : item,
          ),
          recurringRules,
          updatedAt: now,
        }

        return materializeNow(next)
      })
    },
    [],
  )

  const deleteTransaction = useCallback((id: string) => {
    const now = new Date().toISOString()
    setState((current) => {
      const existing = current.transactions.find((item) => item.id === id)
      const stopSeries =
        existing?.recurrence !== 'none' && Boolean(existing?.recurringRuleId)

      return {
        ...current,
        transactions: current.transactions.filter((item) => item.id !== id),
        recurringRules: stopSeries
          ? current.recurringRules.filter(
              (rule) => rule.id !== existing?.recurringRuleId,
            )
          : current.recurringRules,
        updatedAt: now,
      }
    })
  }, [])

  const addCategory = useCallback((input: CategoryInput): Category => {
    const now = new Date().toISOString()
    const category: Category = {
      id: createId('cat'),
      nameEn: input.nameEn.trim(),
      nameBn: input.nameBn.trim(),
      type: input.type,
      color: input.color,
      custom: true,
    }

    setState((current) => ({
      ...current,
      customCategories: [...current.customCategories, category],
      updatedAt: now,
    }))

    return category
  }, [])

  const deleteCategory = useCallback(
    (id: string): boolean => {
      const category = state.customCategories.find((item) => item.id === id)
      if (!category) return false

      const inUse =
        state.transactions.some((item) => item.categoryId === id) ||
        state.recurringRules.some((rule) => rule.categoryId === id)
      if (inUse) return false

      const now = new Date().toISOString()
      setState((current) => ({
        ...current,
        customCategories: current.customCategories.filter(
          (item) => item.id !== id,
        ),
        updatedAt: now,
      }))
      return true
    },
    [state],
  )

  const toggleRecurringRule = useCallback((id: string) => {
    const now = new Date().toISOString()
    setState((current) => ({
      ...current,
      recurringRules: current.recurringRules.map((rule) =>
        rule.id === id
          ? { ...rule, active: !rule.active, updatedAt: now }
          : rule,
      ),
      updatedAt: now,
    }))
  }, [])

  const deleteRecurringRule = useCallback((id: string) => {
    const now = new Date().toISOString()
    setState((current) => ({
      ...current,
      recurringRules: current.recurringRules.filter((rule) => rule.id !== id),
      updatedAt: now,
    }))
  }, [])

  const importBackup = useCallback(
    (payload: BackupPayload): BackupMergeSummary => {
      const merged = mergeBackup(state, payload)
      const next = materializeNow(merged.state)
      setState(next)
      return merged.summary
    },
    [state],
  )

  const adoptLedgerState = useCallback((next: LedgerState) => {
    setState(materializeNow(next))
  }, [])

  const resetLedger = useCallback(() => {
    setState(createEmptyLedgerState())
  }, [])

  const value = useMemo<LedgerContextValue>(
    () => ({
      state,
      categories,
      transactions,
      recurringRules: state.recurringRules,
      currentMonth: currentMonthKey(),
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      deleteCategory,
      toggleRecurringRule,
      deleteRecurringRule,
      importBackup,
      adoptLedgerState,
      resetLedger,
    }),
    [
      state,
      categories,
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      deleteCategory,
      toggleRecurringRule,
      deleteRecurringRule,
      importBackup,
      adoptLedgerState,
      resetLedger,
    ],
  )

  return (
    <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>
  )
}

export function useLedger(): LedgerContextValue {
  const context = useContext(LedgerContext)
  if (!context) {
    throw new Error('useLedger must be used inside <LedgerProvider>')
  }
  return context
}
