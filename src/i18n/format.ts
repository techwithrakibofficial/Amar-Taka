import type { Language } from './translations'

/**
 * Formats an amount in Bangladeshi Taka using the correct numeral system:
 * Bangla digits for `bn`, Western grouping (lakh/crore aware) for `en-BD`.
 */
export function formatBDT(value: number, lang: Language): string {
  const safe = Number.isFinite(value) ? value : 0
  const absolute = Math.abs(safe)
  const formatter = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const sign = safe < 0 ? '−' : ''
  return `${sign}৳ ${formatter.format(absolute)}`
}

export function formatNumber(value: number, lang: Language): string {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(safe)
}

function localDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/** Formats a YYYY-MM-DD ledger date for the active language. */
export function formatDate(value: string, lang: Language): string {
  const date = localDate(value)
  if (!date) return value
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Formats a YYYY-MM month key (for chart headings/legends). */
export function formatMonth(value: string, lang: Language): string {
  const date = localDate(`${value}-01`)
  if (!date) return value
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    month: 'short',
    year: 'numeric',
  }).format(date)
}
