import type { ReactNode } from 'react'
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
  const recent = transactions.slice(0, 4)

  return (
    <div className="space-y-4 pt-1">
      {/* Luxury Fintech Hero Balance Card */}
      <Reveal>
        <div className="relative overflow-hidden rounded-[1.85rem] border border-white/15 bg-gradient-to-br from-night-800/95 via-night-850/95 to-night-900/95 p-6 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10">
          <div
            className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-mint-500/18 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="dot-live h-2 w-2 rounded-full bg-mint-400 shadow-[0_0_8px_#34d399]" />
                <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/50">
                  {t('home.balance')}
                </span>
              </div>
              <span className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[10.5px] font-semibold text-white/70 shadow-sm">
                {formatMonth(currentMonth, lang)}
              </span>
            </div>

            <div className="mt-3">
              <p className="amount-digits text-[38px] sm:text-[42px] font-extrabold leading-none tracking-tight">
                <AnimatedAmount
                  value={totals.balance}
                  className="text-gradient drop-shadow-sm"
                />
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-white/45">
                {t('home.balanceHint')}
              </p>
            </div>

            {/* Income & Expense Sub-Badges */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-mint-400/25 bg-gradient-to-b from-mint-500/15 to-mint-500/5 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-mint-300">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-mint-400/20">
                    <ArrowDownIcon className="h-3.5 w-3.5" />
                  </span>
                  <span>{t('home.income')}</span>
                </div>
                <AnimatedAmount
                  value={monthly.income}
                  className="amount-digits mt-2 block text-[17px] font-bold text-white tracking-tight"
                />
              </div>

              <div className="rounded-2xl border border-rose-400/25 bg-gradient-to-b from-rose-500/15 to-rose-500/5 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-rose-300">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-rose-400/20">
                    <ArrowUpIcon className="h-3.5 w-3.5" />
                  </span>
                  <span>{t('home.expense')}</span>
                </div>
                <AnimatedAmount
                  value={monthly.expense}
                  className="amount-digits mt-2 block text-[17px] font-bold text-white tracking-tight"
                />
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Quick Actions (Add Income / Add Expense) */}
      <Reveal delay={0.05}>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('ledger', 'income')}
            className="group flex items-center gap-3 rounded-2xl border border-mint-400/25 bg-night-850/80 p-3.5 text-left shadow-lg backdrop-blur-xl transition-all duration-200 active:scale-[0.97] hover:border-mint-400/40 hover:bg-night-800"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-400/20 text-mint-300 ring-1 ring-mint-400/30 group-hover:scale-105 transition-transform">
              <ArrowDownIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-white">
                {t('home.addIncome')}
              </span>
              <span className="block text-[9.5px] text-white/40">
                {t('home.thisMonth')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ledger', 'expense')}
            className="group flex items-center gap-3 rounded-2xl border border-rose-400/25 bg-night-850/80 p-3.5 text-left shadow-lg backdrop-blur-xl transition-all duration-200 active:scale-[0.97] hover:border-rose-400/40 hover:bg-night-800"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-400/20 text-rose-300 ring-1 ring-rose-400/30 group-hover:scale-105 transition-transform">
              <ArrowUpIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-white">
                {t('home.addExpense')}
              </span>
              <span className="block text-[9.5px] text-white/40">
                {t('home.thisMonth')}
              </span>
            </div>
          </button>
        </div>
      </Reveal>

      {/* Mini Stats Grid */}
      <Reveal delay={0.1}>
        <div className="grid grid-cols-3 gap-2.5">
          <MiniStat
            label={t('home.income')}
            value={monthly.income}
            tone="mint"
            icon={<ArrowDownIcon className="h-3.5 w-3.5" />}
          />
          <MiniStat
            label={t('home.expense')}
            value={monthly.expense}
            tone="rose"
            icon={<ArrowUpIcon className="h-3.5 w-3.5" />}
          />
          <MiniStat
            label={t('home.savings')}
            value={monthly.savings}
            tone="gold"
            icon={<TakaIcon className="h-3.5 w-3.5" />}
          />
        </div>
      </Reveal>

      {/* Financial Target Plan Card */}
      <Reveal delay={0.15}>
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
                <span className="text-[11px] font-bold text-mint-300">45%</span>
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
                  style={{ width: '45%' }}
                />
              </div>
            </div>
          </div>
        </GlassCard>
      </Reveal>

      {/* Recent Transactions */}
      <Reveal delay={0.2}>
        <GlassCard>
          <div className="flex items-center justify-between px-4 pt-4 pb-2 border-b border-white/[0.06]">
            <h3 className="text-[13.5px] font-bold text-white">
              {t('home.recent')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/5 px-2.5 py-1 text-[10.5px] font-bold text-mint-300 transition-colors hover:bg-white/10"
            >
              <span>{t('common.seeAll')}</span>
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {recent.length > 0 ? (
            <div className="divide-y divide-white/[0.04]">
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

      <Reveal delay={0.25}>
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

function MiniStat({
  label,
  value,
  tone,
  icon,
}: {
  label: string
  value: number
  tone: 'mint' | 'rose' | 'gold'
  icon: ReactNode
}) {
  const surfaces = {
    mint: 'border-mint-400/25 bg-gradient-to-b from-mint-500/12 to-mint-500/4 text-mint-300',
    rose: 'border-rose-400/25 bg-gradient-to-b from-rose-500/12 to-rose-500/4 text-rose-300',
    gold: 'border-gold-400/25 bg-gradient-to-b from-gold-500/12 to-gold-500/4 text-gold-300',
  } as const

  return (
    <div className={`rounded-2xl border p-3 backdrop-blur-md shadow-md ${surfaces[tone]}`}>
      <div className="flex items-center gap-1 text-[10px] font-bold text-white/60">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <AnimatedAmount
        value={value}
        className="amount-digits mt-1.5 block truncate text-[13.5px] font-extrabold text-white"
      />
    </div>
  )
}
