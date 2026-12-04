import { describe, expect, it } from 'vitest'
import { formatBDT, formatNumber } from './format'

describe('formatBDT', () => {
  it('renders Bangla numerals and the taka symbol for Bangla', () => {
    expect(formatBDT(1234567.5, 'bn')).toBe('৳ ১২,৩৪,৫৬৭.৫০')
  })

  it('renders Western digits with lakh/crore grouping for English', () => {
    expect(formatBDT(1234567.5, 'en')).toBe('৳ 1,234,567.50')
  })

  it('always shows two decimal places', () => {
    expect(formatBDT(0, 'en')).toBe('৳ 0.00')
    expect(formatBDT(12, 'bn')).toBe('৳ ১২.০০')
  })

  it('places the sign before the symbol for negative amounts', () => {
    expect(formatBDT(-250.25, 'en')).toBe('−৳ 250.25')
  })

  it('guards against NaN and Infinity', () => {
    expect(formatBDT(Number.NaN, 'en')).toBe('৳ 0.00')
    expect(formatBDT(Number.POSITIVE_INFINITY, 'bn')).toBe('৳ ০.০০')
  })
})

describe('formatNumber', () => {
  it('formats plain numbers in both locales', () => {
    expect(formatNumber(1200, 'en')).toBe('1,200')
    expect(formatNumber(1200, 'bn')).toBe('১,২০০')
  })
})
