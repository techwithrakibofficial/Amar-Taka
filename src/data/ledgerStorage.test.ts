import { describe, expect, it } from 'vitest'
import {
  LEDGER_STORAGE_KEY,
  createEmptyLedgerState,
  loadLedgerState,
  saveLedgerState,
  type StorageLike,
} from '../data/ledgerStorage'
import type { LedgerState } from '../domain/types'

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  values: Record<string, string>
} {
  const values = { ...initial }
  return {
    values,
    getItem: (key) => values[key] ?? null,
    setItem: (key, value) => {
      values[key] = value
    },
    removeItem: (key) => {
      delete values[key]
    },
  }
}

const now = new Date('2026-12-04T10:00:00.000Z')

function stateFixture(): LedgerState {
  const state = createEmptyLedgerState(now)
  state.transactions.push({
    id: 'txn-1',
    type: 'income',
    amount: 5000,
    categoryId: 'salary',
    date: '2026-12-01',
    note: 'December salary',
    recurrence: 'none',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  })
  state.lastRecurringRun = '2026-12-04'
  return state
}

describe('ledger storage', () => {
  it('returns an empty, versioned state when no data exists', () => {
    const state = loadLedgerState(memoryStorage(), now)
    expect(state).toEqual(createEmptyLedgerState(now))
    expect(state.schemaVersion).toBe(1)
  })

  it('round-trips a ledger through storage', () => {
    const storage = memoryStorage()
    const state = stateFixture()

    expect(saveLedgerState(state, storage)).toBe(true)
    expect(JSON.parse(storage.values[LEDGER_STORAGE_KEY])).toMatchObject({
      schemaVersion: 1,
    })
    expect(loadLedgerState(storage, now)).toEqual(state)
  })

  it('migrates a legacy payload without a schemaVersion', () => {
    const legacy = {
      transactions: stateFixture().transactions,
      updatedAt: now.toISOString(),
    }
    const storage = memoryStorage({
      [LEDGER_STORAGE_KEY]: JSON.stringify(legacy),
    })

    const state = loadLedgerState(storage, now)
    expect(state.schemaVersion).toBe(1)
    expect(state.transactions).toHaveLength(1)
    expect(state.customCategories).toEqual([])
    expect(state.recurringRules).toEqual([])
    expect(state.lastRecurringRun).toBeNull()
  })

  it('fails safe on corrupted JSON and unsupported versions', () => {
    const corrupted = memoryStorage({
      [LEDGER_STORAGE_KEY]: '{not-json',
    })
    expect(loadLedgerState(corrupted, now)).toEqual(createEmptyLedgerState(now))

    const future = memoryStorage({
      [LEDGER_STORAGE_KEY]: JSON.stringify({
        ...stateFixture(),
        schemaVersion: 99,
      }),
    })
    expect(loadLedgerState(future, now)).toEqual(createEmptyLedgerState(now))
  })

  it('reports storage write failures without throwing', () => {
    const failing: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota exceeded')
      },
      removeItem: () => undefined,
    }
    expect(saveLedgerState(stateFixture(), failing)).toBe(false)
  })
})
