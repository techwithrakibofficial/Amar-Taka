import { useI18n } from '../i18n/I18nProvider'
import { GlobeIcon } from './Icons'

export function LanguageToggle() {
  const { lang, toggleLang } = useI18n()
  const next = lang === 'bn' ? 'English' : 'বাংলা'

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={`Switch language to ${next}`}
      title={`Switch language to ${next}`}
      className="glass-pill group inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold tracking-wide text-white/80 transition-colors hover:text-white active:scale-[0.97]"
    >
      <GlobeIcon className="h-4 w-4 text-mint-300" />
      <span className="min-w-7 text-center">{lang === 'bn' ? 'বাং' : 'EN'}</span>
    </button>
  )
}
