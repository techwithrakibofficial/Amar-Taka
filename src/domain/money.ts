/** Money helpers shared by the ledger, backups and tests. */

export const MAX_AMOUNT_BDT = 1_000_000_000_000

/** Rounds a BDT amount to two decimals without binary floating-point drift. */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.round((value + Number.EPSILON) * 100) / 100
}

const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯'

function toWesternDigits(value: string): string {
  return value.replace(/[০-৯]/g, (digit) =>
    String(BANGLA_DIGITS.indexOf(digit)),
  )
}

/**
 * Parses a human-entered BDT amount. Accepts Bangla or Western digits,
 * optional commas, spaces and the ৳ symbol. Returns null for invalid values.
 */
export function parseAmountInput(value: string | number): number | null {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0 || value > MAX_AMOUNT_BDT) {
      return null
    }
    return roundMoney(value)
  }

  const cleaned = toWesternDigits(value)
    .replace(/৳|taka|টাকা/gi, '')
    .replace(/[,\s]/g, '')
    .trim()

  if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(cleaned)) return null

  const amount = Number(cleaned)
  if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT_BDT) {
    return null
  }
  return roundMoney(amount)
}

/** Converts BDT to integer paisa for exact arithmetic. */
export function toPaisa(value: number): number {
  return Math.round(roundMoney(value) * 100)
}

export function fromPaisa(value: number): number {
  return roundMoney(value / 100)
}
