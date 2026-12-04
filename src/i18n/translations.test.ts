import { describe, expect, it } from 'vitest'
import { translations } from './translations'

describe('translations', () => {
  const enKeys = Object.keys(translations.en).sort()
  const bnKeys = Object.keys(translations.bn).sort()

  it('has exactly the same keys in Bangla and English', () => {
    expect(bnKeys).toEqual(enKeys)
  })

  it('has no empty or whitespace-only strings', () => {
    for (const lang of ['en', 'bn'] as const) {
      for (const [key, value] of Object.entries(translations[lang])) {
        expect(value.trim(), `${lang}.${key}`).not.toBe('')
      }
    }
  })

  it('keeps interpolation placeholders in sync between languages', () => {
    for (const key of enKeys as Array<keyof typeof translations.en>) {
      const enPlaceholders = translations.en[key].match(/\{\w+\}/g) ?? []
      const bnPlaceholders = translations.bn[key].match(/\{\w+\}/g) ?? []
      expect(bnPlaceholders, key).toEqual(enPlaceholders)
    }
  })
})
