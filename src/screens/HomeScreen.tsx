import { useI18n } from '../i18n/I18nProvider'
import { formatMonth } from '../i18n/format'
import { useEffects } from '../effects/EffectsProvider'
import { useLedger } from '../data/LedgerProvider'
import {
  calculateMonthlySummary,
  calculateTotals,
} from '../domain/finance'
import { categoryById } from '../domain/categories'
import type { TransactionType } from '../domain/types'
import { AnimatedAmount } from '../components/AnimatedAmount'
import { AppFooter } from '../components/AppFooter'
import { EmptyState } from '../components/EmptyState'
import { GlassCard } from '../components/GlassCard'
import { Reveal } from '../components/Reveal'
import { TransactionItem } from '../components/TransactionItem'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChartIcon,
  ChevronRightIcon,
  SparklesIcon,
  TakaIcon,
  WalletIcon,
} from '../components/Icons'

export function HomeScreen({
  onNavigate,
}: {
  onNavigate: (
    tab: 'ledger' | 'reports',
    action?: TransactionType,
  ) => void
}) {
  const { t, lang } = useI18n()
  const { autoApplied } = useEffects()
  const { transactions, categories, currentMonth } = useLedger()

  const totals = calculateTotals(transactions)
  const monthly = calculateMonthlySummary(transactions, currentMonth)
  const recent = transactions.slice(0, 5)

  return (
    <div className="space-y-4 pt-1">
      {/* Luxury Fintech Wallet Card */}
      <Reveal>
        <div className="relative overflow-hidden rounded-[1.85rem] border border-white/14 bg-gradient-to-br from-[#121c33] via-[#0d1527] to-[#080d1a] p-5 sm:p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/10">
          <div
            className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-mint-500/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-violet-500/18 blur-3xl"
            aria-hidden="true"
          />
          <TakaIcon
            className="pointer-events-none absolute right-5 top-12 h-24 w-24 text-white/[0.03]"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/55">
                {t('home.balance')}
              </span>
              <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[10.5px] font-semibold text-white/75">
                {formatMonth(currentMonth, lang)}
              </span>
            </div>

            <div className="mt-2.5">
              <p className="amount-digits text-[38px] sm:text-[42px] font-extrabold leading-none tracking-tight">
                <AnimatedAmount
                  value={totals.balance}
                  className="text-gradient"
                />
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-white/45">
                {t('home.balanceHint')}
              </p>
            </div>

            {/* Unified Monthly Summary Strip */}
            <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-black/25 p-2.5 backdrop-blur-md">
              <div className="rounded-xl bg-mint-500/[0.08] px-2.5 py-2">
                <p className="flex items-center gap-1 text-[9.5px] font-semibold text-mint-300">
                  <ArrowDownIcon className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t('home.income')}</span>
                </p>
                <AnimatedAmount
                  value={monthly.income}
                  className="amount-digits mt-1 block truncate text-[13px] font-bold text-white"
                />
              </div>

              <div className="rounded-xl bg-rose-500/[0.08] px-2.5 py-2">
                <p className="flex items-center gap-1 text-[9.5px] font-semibold text-rose-300">
                  <ArrowUpIcon className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t('home.expense')}</span>
                </p>
                <AnimatedAmount
                  value={monthly.expense}
                  className="amount-digits mt-1 block truncate text-[13px] font-bold text-white"
                />
              </div>

              <div className="rounded-xl bg-gold-500/[0.08] px-2.5 py-2">
                <p className="flex items-center gap-1 text-[9.5px] font-semibold text-gold-300">
                  <TakaIcon className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t('home.savings')}</span>
                </p>
                <AnimatedAmount
                  value={monthly.savings}
                  className="amount-digits mt-1 block truncate text-[13px] font-bold text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Quick Actions */}
      <Reveal delay={0.05}>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('ledger', 'income')}
            className="group flex items-center gap-3 rounded-2xl border border-mint-400/25 bg-gradient-to-br from-mint-500/15 to-night-850 p-3.5 text-left shadow-lg transition-all duration-200 active:scale-[0.97] hover:border-mint-400/45"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-400/20 text-mint-300 ring-1 ring-mint-400/35">
              <ArrowDownIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-white">
                {t('home.addIncome')}
              </span>
              <span className="block text-[9.5px] text-white/45">
                {t('home.thisMonth')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ledger', 'expense')}
            className="group flex items-center gap-3 rounded-2xl border border-rose-400/25 bg-gradient-to-br from-rose-500/15 to-night-850 p-3.5 text-left shadow-lg transition-all duration-200 active:scale-[0.97] hover:border-rose-400/45"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-400/20 text-rose-300 ring-1 ring-rose-400/35">
              <ArrowUpIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-white">
                {t('home.addExpense')}
              </span>
              <span className="block text-[9.5px] text-white/45">
                {t('home.thisMonth')}
              </span>
            </div>
          </button>
        </div>
      </Reveal>

      {/* Plan Card (Containing home.planTitle & planBody) */}
      <Reveal delay={0.1}>
        <GlassCard className="p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-400/15 text-violet-300 shadow-inner">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-mint-400/30 bg-mint-400/10 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-mint-300">
                  {t('home.planBadge')}
                </span>
                <span className="text-[11px] font-bold text-mint-300">100%</span>
              </div>
              <h3 className="mt-1.5 text-[13px] font-bold text-white">
                {t('home.planTitle')}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-white/50">
                {t('home.planBody')}
              </p>
              <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-mint-500 via-mint-300 to-violet-400 shadow-sm"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        </GlassCard>
      </Reveal>

      {/* Recent Transactions */}
      <Reveal delay={0.15}>
        <GlassCard>
          <div className="flex items-center justify-between px-4 pt-4 pb-2.5 border-b border-white/[0.06]">
            <h3 className="text-[13.5px] font-bold text-white">
              {t('home.recent')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 py-1 text-[10.5px] font-bold text-mint-300 transition-colors hover:bg-white/10"
            >
              <span>{t('common.seeAll')}</span>
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {recent.length > 0 ? (
            <div className="divide-y divide-white/[0.05]">
              {recent.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  category={categoryById(categories, transaction.categoryId)}
                  compact
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<WalletIcon className="h-7 w-7 text-white/30" />}
              title={t('home.emptyTitle')}
              body={t('home.emptyBody')}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[10.5px] font-bold text-white/80 transition-colors hover:text-white"
                >
                  <ChartIcon className="h-3.5 w-3.5 text-violet-300" />
                  <span>{t('reports.title')}</span>
                </button>
              }
            />
          )}
        </GlassCard>
      </Reveal>

      <Reveal delay={0.2}>
        <AppFooter />
        {autoApplied ? (
          <p className="mt-1 text-center text-[9px] text-gold-300/60">
            {t('settings.effectsAutoNote')}
          </p>
        ) : null}
      </Reveal>
    </div>
  )
}
