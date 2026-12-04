import type { MonthlyPoint } from '../domain/finance'
import { useEffects } from '../effects/EffectsProvider'
import { formatBDT, formatMonth } from '../i18n/format'
import { useI18n } from '../i18n/I18nProvider'

export function MonthlyTrend({ points }: { points: MonthlyPoint[] }) {
  const { t, lang } = useI18n()
  const { profile } = useEffects()

  const max = Math.max(
    1,
    ...points.flatMap((point) => [
      point.summary.income,
      point.summary.expense,
    ]),
  )

  return (
    <div>
      <div className="mb-4 flex items-center justify-end gap-3 text-[9.5px] font-medium text-white/45">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-mint-300" aria-hidden="true" />
          {t('reports.legendIncome')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-400" aria-hidden="true" />
          {t('reports.legendExpense')}
        </span>
      </div>

      <div className="flex items-end gap-1.5 sm:gap-3">
        {points.map((point) => {
          const incomeHeight = (point.summary.income / max) * 100
          const expenseHeight = (point.summary.expense / max) * 100
          const transition = profile.animate
            ? 'height 600ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none'

          return (
            <div
              key={point.monthKey}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <div
                className="flex h-28 w-full items-end justify-center gap-1 rounded-xl bg-white/[0.025] px-1 pb-1"
                aria-label={`${formatMonth(point.monthKey, lang)}: ${t(
                  'reports.legendIncome',
                )} ${formatBDT(point.summary.income, lang)}, ${t(
                  'reports.legendExpense',
                )} ${formatBDT(point.summary.expense, lang)}`}
              >
                <span
                  className="w-[38%] max-w-3 rounded-t-[4px] bg-gradient-to-t from-mint-500/70 to-mint-300"
                  style={{
                    height: `${incomeHeight}%`,
                    minHeight: point.summary.income > 0 ? 3 : 0,
                    transition,
                  }}
                />
                <span
                  className="w-[38%] max-w-3 rounded-t-[4px] bg-gradient-to-t from-rose-400/60 to-rose-400"
                  style={{
                    height: `${expenseHeight}%`,
                    minHeight: point.summary.expense > 0 ? 3 : 0,
                    transition,
                  }}
                />
              </div>
              <span className="truncate text-[8.5px] font-medium text-white/40">
                {formatMonth(point.monthKey, lang)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
