import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  LANGUAGE_LABELS,
  translations,
  type Language,
  type TranslationKey,
} from './translations'

const STORAGE_KEY = 'amartaka.lang'

type TranslationVars = Record<string, string | number>

export interface I18nContextValue {
  lang: Language
  setLang: (lang: Language) => void
  toggleLang: () => void
  t: (key: TranslationKey, vars?: TranslationVars) => string
  languages: typeof LANGUAGE_LABELS
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function detectLanguage(): Language {
  if (typeof window === 'undefined') return 'en'

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'bn' || stored === 'en') return stored
  } catch {
    // Storage can be blocked inside hardened WebViews; fall back to locale.
  }

  const candidates = window.navigator.languages?.length
    ? window.navigator.languages
    : [window.navigator.language]

  for (const candidate of candidates) {
    if (candidate?.toLowerCase().startsWith('bn')) return 'bn'
  }

  return 'en'
}

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(detectLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Non-fatal: the session still keeps the chosen language in memory.
    }
  }, [lang])

  const setLang = useCallback((next: Language) => setLangState(next), [])
  const toggleLang = useCallback(
    () => setLangState((current) => (current === 'bn' ? 'en' : 'bn')),
    [],
  )

  const value = useMemo<I18nContextValue>(() => {
    const dictionary = translations[lang]
    return {
      lang,
      setLang,
      toggleLang,
      languages: LANGUAGE_LABELS,
      t: (key, vars) => interpolate(dictionary[key] ?? translations.en[key] ?? key, vars),
    }
  }, [lang, setLang, toggleLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used inside <I18nProvider>')
  }
  return context
}
