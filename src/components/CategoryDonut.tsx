import type { CategoryBreakdown } from '../domain/finance'
import { categoryName } from '../domain/categories'
import { useEffects } from '../effects/EffectsProvider'
import { formatBDT, formatNumber } from '../i18n/format'
import { useI18n } from '../i18n/I18nProvider'

/**
 * Lightweight SVG donut chart. Motion is driven by the central effects profile,
 * so Lite/Off modes render instantly without blur, glow or transitions.
 */
export function CategoryDonut({
  items,
  centerLabel,
  centerValue,
}: {
  items: CategoryBreakdown[]
  centerLabel: string
  centerValue: number
}) {
  const { lang } = useI18n()
  const { profile } = useEffects()

  const total = items.reduce((sum, item) => sum + item.total, 0)
  const radius = 46
  const circumference = 2 * Math.PI * radius
  let offset = 0

  const segments = items.map((item) => {
    const length = total === 0 ? 0 : (item.total / total) * circumference
    const segment = {
      id: item.category.id,
      color: item.category.color,
      dash: `${Math.max(length - 2.5, 0)} ${circumference}`,
      offset: -offset,
    }
    offset += length
    return segment
  })

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={centerLabel}
        >
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="12"
          />
          {segments.map((segment) => (
            <circle
              key={segment.id}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={segment.dash}
              strokeDashoffset={segment.offset}
              style={{
                transition: profile.animate
                  ? 'stroke-dasharray 650ms cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'none',
              }}
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="max-w-[95px] text-[9px] font-semibold uppercase tracking-[0.1em] text-white/40">
            {centerLabel}
          </span>
          <span className="amount-digits mt-1 text-[17px] font-extrabold text-white">
            {formatBDT(centerValue, lang)}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-1.5">
        {items.map((item) => (
          <li key={item.category.id} className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: item.category.color,
                boxShadow: profile.animate
                  ? `0 0 8px ${item.category.color}88`
                  : undefined,
              }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-[11px] text-white/65">
              {categoryName(item.category, lang)}
            </span>
            <span className="shrink-0 text-[9.5px] text-white/35">
              {formatNumber(item.percentage, lang)}%
            </span>
            <span className="amount-digits shrink-0 text-[11px] font-semibold text-white/80">
              {formatBDT(item.total, lang)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
