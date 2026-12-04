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
    <div className="space-y-4">
      <Reveal>
        <GlassCard className="p-5">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-violet-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-12 h-48 w-48 rounded-full bg-mint-500/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                  <span className="dot-live h-1.5 w-1.5 rounded-full bg-mint-300" />
                  {t('home.balance')}
                </p>
                <p className="amount-digits mt-2 text-[34px] font-extrabold leading-none tracking-tight">
                  <AnimatedAmount
                    value={totals.balance}
                    className="text-gradient"
                  />
                </p>
                <p className="mt-2 text-[11px] text-white/40">
                  {t('home.balanceHint')}
                </p>
              </div>

              <span className="glass-pill shrink-0 px-2.5 py-1 text-[10px] font-semibold text-white/60">
                {formatMonth(currentMonth, lang)}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-mint-400/20 bg-mint-400/[0.08] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-mint-300/85">
                  <ArrowDownIcon className="h-3.5 w-3.5" />
                  {t('home.income')}
                </p>
                <AnimatedAmount
                  value={monthly.income}
                  className="amount-digits mt-1 block text-[15px] font-bold text-white"
                />
              </div>
              <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-rose-400/90">
                  <ArrowUpIcon className="h-3.5 w-3.5" />
                  {t('home.expense')}
                </p>
                <AnimatedAmount
                  value={monthly.expense}
                  className="amount-digits mt-1 block text-[15px] font-bold text-white"
                />
              </div>
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('ledger', 'income')}
            className="glass group flex items-center gap-2.5 p-3 text-left transition-transform active:scale-[0.98]"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-mint-400/25 bg-mint-400/15 text-mint-300">
              <ArrowDownIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-semibold text-white">
                {t('home.addIncome')}
              </span>
              <span className="block text-[9px] text-white/35">
                {t('home.thisMonth')}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ledger', 'expense')}
            className="glass group flex items-center gap-2.5 p-3 text-left transition-transform active:scale-[0.98]"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-400/15 text-rose-400">
              <ArrowUpIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-semibold text-white">
                {t('home.addExpense')}
              </span>
              <span className="block text-[9px] text-white/35">
                {t('home.thisMonth')}
              </span>
            </span>
          </button>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="grid grid-cols-3 gap-2">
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

      <Reveal delay={0.15}>
        <GlassCard className="p-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-400/15 text-violet-300">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-mint-400/30 bg-mint-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-mint-300">
                  {t('home.planBadge')}
                </span>
                <span className="text-[10px] font-semibold text-white/40">45%</span>
              </div>
              <h3 className="mt-1.5 text-[13px] font-semibold text-white">
                {t('home.planTitle')}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                {t('home.planBody')}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-mint-500 via-mint-300 to-violet-400"
                  style={{ width: '45%' }}
                />
              </div>
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.2}>
        <GlassCard>
          <div className="flex items-center justify-between px-4 pt-3.5">
            <h3 className="text-[13px] font-semibold text-white">
              {t('home.recent')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-mint-300/85 transition-colors hover:text-mint-300"
            >
              {t('common.seeAll')}
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {recent.length > 0 ? (
            <div className="mt-2 divide-y divide-white/[0.055]">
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
              icon={<WalletIcon className="h-6 w-6" />}
              title={t('home.emptyTitle')}
              body={t('home.emptyBody')}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold text-white/70 transition-colors hover:text-white"
                >
                  <ChartIcon className="h-3.5 w-3.5 text-violet-300" />
                  {t('reports.title')}
                </button>
              }
            />
          )}
        </GlassCard>
      </Reveal>

      <Reveal delay={0.25}>
        <AppFooter />
        {autoApplied ? (
          <p className="mt-1 text-center text-[9px] text-gold-300/55">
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
    mint: 'border-mint-400/20 bg-mint-400/[0.07]',
    rose: 'border-rose-400/20 bg-rose-400/[0.07]',
    gold: 'border-gold-400/20 bg-gold-400/[0.07]',
  } as const
  const accents = {
    mint: 'text-mint-300',
    rose: 'text-rose-400',
    gold: 'text-gold-300',
  } as const

  return (
    <div className={`rounded-2xl border p-2.5 ${surfaces[tone]}`}>
      <div className={`flex items-center gap-1 ${accents[tone]}`}>
        {icon}
        <span className="truncate text-[9px] font-medium text-white/45">{label}</span>
      </div>
      <AnimatedAmount
        value={value}
        className="amount-digits mt-1.5 block truncate text-[12px] font-bold text-white/90"
      />
    </div>
  )
}
