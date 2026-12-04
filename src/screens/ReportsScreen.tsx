import { useMemo } from 'react'
import {
  calculateMonthlySummary,
  categoryBreakdown,
  monthlyAverageExpense,
  monthlyTrend,
} from '../domain/finance'
import { categoryName } from '../domain/categories'
import { useLedger } from '../data/LedgerProvider'
import { useI18n } from '../i18n/I18nProvider'
import { formatBDT, formatMonth, formatNumber } from '../i18n/format'
import { AnimatedAmount } from '../components/AnimatedAmount'
import { AppFooter } from '../components/AppFooter'
import { CategoryDonut } from '../components/CategoryDonut'
import { EmptyState } from '../components/EmptyState'
import { GlassCard } from '../components/GlassCard'
import { MonthlyTrend } from '../components/MonthlyTrend'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { ChartIcon, SparklesIcon, TakaIcon } from '../components/Icons'

export function ReportsScreen() {
  const { t, lang } = useI18n()
  const { transactions, categories, currentMonth } = useLedger()

  const monthly = useMemo(
    () => calculateMonthlySummary(transactions, currentMonth),
    [transactions, currentMonth],
  )
  const expenseBreakdown = useMemo(
    () => categoryBreakdown(transactions, 'expense', categories, currentMonth),
    [transactions, categories, currentMonth],
  )
  const incomeBreakdown = useMemo(
    () => categoryBreakdown(transactions, 'income', categories, currentMonth),
    [transactions, categories, currentMonth],
  )
  const trend = useMemo(
    () => monthlyTrend(transactions, 6),
    [transactions],
  )
  const averageExpense = useMemo(
    () => monthlyAverageExpense(transactions, currentMonth),
    [transactions, currentMonth],
  )
  const topCategory = expenseBreakdown[0]

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('reports.title')}
          subtitle={t('reports.subtitle')}
          badge={t('reports.badge')}
          icon={<ChartIcon className="h-5 w-5" />}
        />
      </Reveal>

      {transactions.length === 0 ? (
        <Reveal delay={0.05}>
          <GlassCard>
            <EmptyState
              icon={<ChartIcon className="h-6 w-6" />}
              title={t('reports.noDataTitle')}
              body={t('reports.noDataBody')}
            />
          </GlassCard>
        </Reveal>
      ) : (
        <>
          <Reveal delay={0.05}>
            <GlassCard className="p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-mint-400/25 bg-mint-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-mint-300">
                    {t('reports.liveBadge')}
                  </span>
                  <h3 className="text-[13px] font-semibold text-white">
                    {t('reports.monthlyOverview')}
                  </h3>
                </div>
                <span className="glass-pill px-2.5 py-1 text-[10px] font-semibold text-white/60">
                  {formatMonth(currentMonth, lang)}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Metric
                  label={t('reports.income')}
                  value={monthly.income}
                  tone="mint"
                />
                <Metric
                  label={t('reports.expense')}
                  value={monthly.expense}
                  tone="rose"
                />
                <Metric
                  label={t('reports.savings')}
                  value={monthly.savings}
                  tone="gold"
                />
                <Metric
                  label={t('reports.netBalance')}
                  value={monthly.balance}
                  tone="violet"
                />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-white/40">
                    {t('reports.averageExpense')}
                  </span>
                  <span className="amount-digits text-[11px] font-semibold text-white/80">
                    {formatBDT(averageExpense, lang)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-white/40">
                    {t('reports.entries')}
                  </span>
                  <span className="text-[11px] font-semibold text-white/80">
                    {formatNumber(monthly.count, lang)}
                  </span>
                </div>
              </div>

              {topCategory ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2">
                  <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-gold-300" />
                  <span className="text-[10px] text-white/45">
                    {t('reports.topCategory')}
                  </span>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: topCategory.category.color }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-white/80">
                    {categoryName(topCategory.category, lang)}
                  </span>
                  <span className="amount-digits shrink-0 text-[11px] font-bold text-white">
                    {formatBDT(topCategory.total, lang)}
                  </span>
                </div>
              ) : null}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.1}>
            <GlassCard className="p-4">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-400/10 text-rose-400">
                  <TakaIcon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h3 className="text-[13px] font-semibold text-white">
                    {t('reports.breakdownTitle')}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-white/40">
                    {t('reports.breakdownHint')}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                {expenseBreakdown.length === 0 ? (
                  <p className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-4 text-center text-[11px] text-white/40">
                    {t('reports.breakdownEmpty')}
                  </p>
                ) : (
                  <CategoryDonut
                    items={expenseBreakdown}
                    centerLabel={t('reports.expense')}
                    centerValue={monthly.expense}
                  />
                )}
              </div>
            </GlassCard>
          </Reveal>

          {incomeBreakdown.length > 0 ? (
            <Reveal delay={0.14}>
              <GlassCard className="p-4">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-mint-400/25 bg-mint-400/10 text-mint-300">
                    <TakaIcon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <h3 className="text-[13px] font-semibold text-white">
                      {t('reports.incomeBreakdownTitle')}
                    </h3>
                    <p className="mt-0.5 text-[10px] text-white/40">
                      {t('reports.incomeBreakdownHint')}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <CategoryDonut
                    items={incomeBreakdown}
                    centerLabel={t('reports.income')}
                    centerValue={monthly.income}
                  />
                </div>
              </GlassCard>
            </Reveal>
          ) : null}

          <Reveal delay={0.18}>
            <GlassCard className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[13px] font-semibold text-white">
                    {t('reports.trendTitle')}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-white/40">
                    {t('reports.trendHint')}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <MonthlyTrend points={trend} />
              </div>
            </GlassCard>
          </Reveal>
        </>
      )}

      <AppFooter />
    </div>
  )
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'mint' | 'rose' | 'gold' | 'violet'
}) {
  const surfaces = {
    mint: 'border-mint-400/20 bg-mint-400/[0.07] text-mint-300',
    rose: 'border-rose-400/20 bg-rose-400/[0.07] text-rose-400',
    gold: 'border-gold-400/20 bg-gold-400/[0.07] text-gold-300',
    violet: 'border-violet-400/20 bg-violet-400/[0.07] text-violet-300',
  } as const

  return (
    <div className={`rounded-2xl border p-2.5 ${surfaces[tone]}`}>
      <p className="text-[9.5px] font-medium text-white/45">{label}</p>
      <AnimatedAmount
        value={value}
        className="amount-digits mt-1 block truncate text-[13px] font-bold text-white"
      />
    </div>
  )
}
