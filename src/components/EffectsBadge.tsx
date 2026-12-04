import { useI18n } from '../i18n/I18nProvider'
import { useEffects } from '../effects/EffectsProvider'
import { SparklesIcon } from './Icons'

const MODE_LABEL = {
  full: 'effects.full',
  lite: 'effects.lite',
  off: 'effects.off',
} as const

export function EffectsBadge({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useI18n()
  const { effectiveMode, autoApplied } = useEffects()

  return (
    <button
      type="button"
      onClick={onOpenSettings}
      aria-label={`${t('effects.title')}: ${t(MODE_LABEL[effectiveMode])}`}
      title={`${t('effects.title')}: ${t(MODE_LABEL[effectiveMode])}`}
      className="glass-pill inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold text-white/80 transition-colors hover:text-white active:scale-[0.97]"
    >
      <SparklesIcon className="h-4 w-4 text-violet-300" />
      <span>{t(MODE_LABEL[effectiveMode])}</span>
      {autoApplied ? (
        <span className="dot-live h-1.5 w-1.5 rounded-full bg-gold-400" aria-hidden="true" />
      ) : null}
    </button>
  )
}
