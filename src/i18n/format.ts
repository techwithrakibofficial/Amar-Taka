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
