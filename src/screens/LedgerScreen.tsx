import { useEffect, useMemo, useState } from 'react'
import { categoryById, categoryName } from '../domain/categories'
import {
  calculateTotals,
  filterTransactions,
} from '../domain/finance'
import type {
  LedgerFilters,
  RecurrenceFrequency,
  Transaction,
  TransactionType,
} from '../domain/types'
import { useLedger } from '../data/LedgerProvider'
import { useI18n } from '../i18n/I18nProvider'
import { formatBDT, formatDate, formatNumber } from '../i18n/format'
import { AnimatedAmount } from '../components/AnimatedAmount'
import { AppFooter } from '../components/AppFooter'
import { EmptyState } from '../components/EmptyState'
import { GlassCard } from '../components/GlassCard'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { TransactionForm } from '../components/TransactionForm'
import { TransactionItem } from '../components/TransactionItem'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  FilterIcon,
  LedgerIcon,
  PlusIcon,
  RepeatIcon,
  SearchIcon,
  TakaIcon,
  TrashIcon,
  WalletIcon,
  XIcon,
} from '../components/Icons'

const EMPTY_FILTERS: LedgerFilters = {
  query: '',
  type: 'all',
  categoryId: 'all',
  from: '',
  to: '',
}

const FIELD_CLASS =
  'w-full rounded-xl border border-white/10 bg-night-900/55 px-3 py-2.5 text-[11.5px] text-white outline-none transition focus:border-mint-400/55'

function recurrenceLabel(
  frequency: Exclude<RecurrenceFrequency, 'none'>,
): 'ledger.recurrenceDaily' | 'ledger.recurrenceWeekly' | 'ledger.recurrenceMonthly' | 'ledger.recurrenceYearly' {
  switch (frequency) {
    case 'daily':
      return 'ledger.recurrenceDaily'
    case 'weekly':
      return 'ledger.recurrenceWeekly'
    case 'monthly':
      return 'ledger.recurrenceMonthly'
    default:
      return 'ledger.recurrenceYearly'
  }
}

export function LedgerScreen({
  initialAction = null,
  onActionConsumed,
}: {
  initialAction?: TransactionType | null
  onActionConsumed?: () => void
}) {
  const { t, lang } = useI18n()
  const {
    transactions,
    categories,
    recurringRules,
    deleteTransaction,
    deleteRecurringRule,
    toggleRecurringRule,
  } = useLedger()

  const [filters, setFilters] = useState<LedgerFilters>(EMPTY_FILTERS)
  const [formState, setFormState] = useState<{
    type: TransactionType
    transaction?: Transaction
  } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null)

  useEffect(() => {
    if (!initialAction) return
    setFormState({ type: initialAction })
    onActionConsumed?.()
  }, [initialAction, onActionConsumed])

  const filtered = useMemo(
    () => filterTransactions(transactions, filters, categories),
    [transactions, filters, categories],
  )
  const filteredTotals = useMemo(() => calculateTotals(filtered), [filtered])
  const hasFilters =
    filters.query.trim() !== '' ||
    filters.type !== 'all' ||
    filters.categoryId !== 'all' ||
    filters.from !== '' ||
    filters.to !== ''

  function patchFilters(patch: Partial<LedgerFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function confirmDelete() {
    if (!pendingDelete) return
    deleteTransaction(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('ledger.title')}
          subtitle={t('ledger.subtitle')}
          badge={t('ledger.badge')}
          icon={<LedgerIcon className="h-5 w-5" />}
        />
      </Reveal>

      <Reveal delay={0.04}>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setFormState({ type: 'income' })}
            className="glass flex items-center gap-2.5 p-3 text-left transition-transform active:scale-[0.98]"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-mint-400/25 bg-mint-400/15 text-mint-300">
              <ArrowDownIcon className="h-4 w-4" />
            </span>
            <span className="text-[12px] font-semibold text-white">
              {t('ledger.addIncome')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFormState({ type: 'expense' })}
            className="glass flex items-center gap-2.5 p-3 text-left transition-transform active:scale-[0.98]"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-400/15 text-rose-400">
              <ArrowUpIcon className="h-4 w-4" />
            </span>
            <span className="text-[12px] font-semibold text-white">
              {t('ledger.addExpense')}
            </span>
          </button>
        </div>
      </Reveal>

      {formState ? (
        <Reveal delay={0.02}>
          <TransactionForm
            key={formState.transaction?.id ?? `new-${formState.type}`}
            transaction={formState.transaction}
            initialType={formState.type}
            onClose={() => setFormState(null)}
          />
        </Reveal>
      ) : null}

      {pendingDelete ? (
        <div
          role="alertdialog"
          aria-label={t('ledger.deleteTransactionConfirm')}
          className="rounded-2xl border border-rose-400/25 bg-rose-400/10 p-3.5"
        >
          <p className="text-[11.5px] leading-relaxed text-rose-100/85">
            {t('ledger.deleteTransactionBody')}
          </p>
          <p className="mt-1 truncate text-[11px] font-semibold text-white/80">
            {pendingDelete.note ||
              categoryName(
                categoryById(categories, pendingDelete.categoryId),
                lang,
              )}{' '}
            · {formatBDT(pendingDelete.amount, lang)}
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={confirmDelete}
              className="rounded-xl bg-rose-400/20 px-3 py-1.5 text-[11px] font-semibold text-rose-300"
            >
              {t('ledger.deleteTransactionConfirm')}
            </button>
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="rounded-xl px-3 py-1.5 text-[11px] font-semibold text-white/45"
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      ) : null}

      <Reveal delay={0.08}>
        <GlassCard className="p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-white">
              {t('reports.monthlyOverview')}
            </h3>
            <span className="text-[10px] text-white/35">
              {t('ledger.results', {
                count: formatNumber(filtered.length, lang),
              })}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-mint-400/20 bg-mint-400/[0.07] p-2.5">
              <p className="text-[9.5px] font-medium text-mint-300/80">
                {t('home.income')}
              </p>
              <AnimatedAmount
                value={filteredTotals.income}
                className="amount-digits mt-1 block text-[12.5px] font-bold text-white"
              />
            </div>
            <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] p-2.5">
              <p className="text-[9.5px] font-medium text-rose-400/85">
                {t('home.expense')}
              </p>
              <AnimatedAmount
                value={filteredTotals.expense}
                className="amount-digits mt-1 block text-[12.5px] font-bold text-white"
              />
            </div>
            <div className="rounded-2xl border border-gold-400/20 bg-gold-400/[0.07] p-2.5">
              <p className="text-[9.5px] font-medium text-gold-300/85">
                {t('reports.netBalance')}
              </p>
              <AnimatedAmount
                value={filteredTotals.balance}
                className="amount-digits mt-1 block text-[12.5px] font-bold text-white"
              />
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.12}>
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 text-white/50">
            <FilterIcon className="h-4 w-4 text-violet-300" />
            <h3 className="text-[12px] font-semibold text-white">
              {t('ledger.filters')}
            </h3>
          </div>

          <div className="relative mt-3">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              value={filters.query}
              onChange={(event) => patchFilters({ query: event.target.value })}
              placeholder={t('ledger.searchPlaceholder')}
              aria-label={t('ledger.searchPlaceholder')}
              className={`${FIELD_CLASS} pl-9`}
            />
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block">
              <span className="mb-1 block text-[9.5px] text-white/35">
                {t('ledger.filterType')}
              </span>
              <select
                value={filters.type}
                onChange={(event) =>
                  patchFilters({
                    type: event.target.value as LedgerFilters['type'],
                  })
                }
                className={FIELD_CLASS}
              >
                <option value="all">{t('common.all')}</option>
                <option value="income">{t('home.income')}</option>
                <option value="expense">{t('home.expense')}</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[9.5px] text-white/35">
                {t('ledger.filterCategory')}
              </span>
              <select
                value={filters.categoryId}
                onChange={(event) =>
                  patchFilters({ categoryId: event.target.value })
                }
                className={FIELD_CLASS}
              >
                <option value="all">{t('common.all')}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {categoryName(category, lang)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[9.5px] text-white/35">
                {t('ledger.filterFrom')}
              </span>
              <input
                type="date"
                value={filters.from}
                onChange={(event) => patchFilters({ from: event.target.value })}
                className={FIELD_CLASS}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[9.5px] text-white/35">
                {t('ledger.filterTo')}
              </span>
              <input
                type="date"
                value={filters.to}
                onChange={(event) => patchFilters({ to: event.target.value })}
                className={FIELD_CLASS}
              />
            </label>
          </div>

          {hasFilters ? (
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] text-white/35">
                {t('ledger.summary', {
                  shown: formatNumber(filtered.length, lang),
                  total: formatNumber(transactions.length, lang),
                })}
              </span>
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-mint-300/80 transition-colors hover:text-mint-300"
              >
                <XIcon className="h-3 w-3" />
                {t('ledger.clearFilters')}
              </button>
            </div>
          ) : null}
        </GlassCard>
      </Reveal>

      <Reveal delay={0.16}>
        <GlassCard>
          {transactions.length === 0 ? (
            <EmptyState
              icon={<WalletIcon className="h-6 w-6" />}
              title={t('ledger.emptyTitle')}
              body={t('ledger.emptyBody')}
              action={
                <button
                  type="button"
                  onClick={() => setFormState({ type: 'expense' })}
                  className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold text-white/70 transition-colors hover:text-white"
                >
                  <PlusIcon className="h-3.5 w-3.5 text-mint-300" />
                  {t('ledger.addExpense')}
                </button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<SearchIcon className="h-6 w-6" />}
              title={t('ledger.noResultsTitle')}
              body={t('ledger.noResultsBody')}
            />
          ) : (
            <div className="divide-y divide-white/[0.055]">
              {filtered.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  category={categoryById(categories, transaction.categoryId)}
                  onEdit={(item) =>
                    setFormState({ type: item.type, transaction: item })
                  }
                  onDelete={(item) => setPendingDelete(item)}
                />
              ))}
            </div>
          )}
        </GlassCard>
      </Reveal>

      {recurringRules.length > 0 ? (
        <Reveal delay={0.2}>
          <GlassCard className="p-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-400/10 text-violet-300">
                <RepeatIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-[13px] font-semibold text-white">
                  {t('ledger.recurringTitle')}
                </h3>
                <p className="mt-0.5 text-[10px] leading-relaxed text-white/40">
                  {t('ledger.recurringHint')}
                </p>
              </div>
            </div>

            <ul className="mt-3 divide-y divide-white/[0.055]">
              {recurringRules.map((rule) => {
                const category = categoryById(categories, rule.categoryId)
                return (
                  <li
                    key={rule.id}
                    className="flex items-center gap-2.5 py-2.5"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-white/85">
                        {rule.note || categoryName(category, lang)}
                      </p>
                      <p className="mt-0.5 truncate text-[9.5px] text-white/40">
                        {t(recurrenceLabel(rule.frequency))} ·{' '}
                        {t('ledger.nextOn', {
                          date: formatDate(rule.nextDate, lang),
                        })}
                        {rule.active ? '' : ` · ${t('ledger.paused')}`}
                      </p>
                    </div>
                    <span
                      className={`amount-digits shrink-0 text-[11px] font-bold ${
                        rule.type === 'income' ? 'text-mint-300' : 'text-rose-400'
                      }`}
                    >
                      {formatBDT(rule.amount, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleRecurringRule(rule.id)}
                      className="rounded-lg px-2 py-1 text-[9.5px] font-semibold text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white/75"
                    >
                      {rule.active ? t('ledger.pause') : t('ledger.resume')}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRecurringRule(rule.id)}
                      aria-label={`${t('ledger.deleteSchedule')} ${
                        rule.note || categoryName(category, lang)
                      }`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-rose-400/10 hover:text-rose-400"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </GlassCard>
        </Reveal>
      ) : null}

      {transactions.length > 0 ? (
        <Reveal delay={0.24}>
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/30">
            <TakaIcon className="h-3.5 w-3.5 text-mint-300/50" />
            {t('app.offline')}
          </div>
        </Reveal>
      ) : null}

      <AppFooter />
    </div>
  )
}
