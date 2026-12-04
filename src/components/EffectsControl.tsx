import { useI18n } from '../i18n/I18nProvider'
import { autoReasonTranslationKey, useEffects } from '../effects/EffectsProvider'
import type { EffectsPreference } from '../effects/types'
import { LeafIcon, PowerIcon, SparklesIcon } from './Icons'

const OPTIONS: Array<{
  id: EffectsPreference
  icon: typeof SparklesIcon
  label: 'effects.full' | 'effects.lite' | 'effects.off'
  desc:
    | 'effects.fullDesc'
    | 'effects.liteDesc'
    | 'effects.offDesc'
  accent: string
}> = [
  {
    id: 'full',
    icon: SparklesIcon,
    label: 'effects.full',
    desc: 'effects.fullDesc',
    accent: 'from-violet-400/25 to-transparent text-violet-300',
  },
  {
    id: 'lite',
    icon: LeafIcon,
    label: 'effects.lite',
    desc: 'effects.liteDesc',
    accent: 'from-mint-400/25 to-transparent text-mint-300',
  },
  {
    id: 'off',
    icon: PowerIcon,
    label: 'effects.off',
    desc: 'effects.offDesc',
    accent: 'from-white/10 to-transparent text-white/70',
  },
]

export function EffectsControl() {
  const { t } = useI18n()
  const {
    preference,
    effectiveMode,
    autoApplied,
    autoReason,
    setPreference,
  } = useEffects()

  return (
    <div>
      <div
        role="radiogroup"
        aria-label={t('effects.title')}
        className="grid grid-cols-3 gap-2"
      >
        {OPTIONS.map((option) => {
          const Icon = option.icon
          const selected = preference === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPreference(option.id)}
              className={`relative flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-all active:scale-[0.98] ${
                selected
                  ? 'border-mint-400/45 bg-white/10 shadow-[0_0_26px_-12px_rgba(75,227,176,0.85)]'
                  : 'border-white/10 bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.06]'
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ring-inset ring-white/10 ${option.accent}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[13px] font-semibold text-white">
                {t(option.label)}
              </span>
              <span className="text-[10px] leading-snug text-white/50">
                {t(option.desc)}
              </span>
              {selected ? (
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-mint-300 shadow-[0_0_8px_rgba(139,255,224,0.9)]" />
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
        <span className="text-white/45">{t('effects.current')}:</span>
        <span className="rounded-full border border-mint-400/25 bg-mint-400/10 px-2 py-0.5 font-semibold text-mint-300">
          {t(
            effectiveMode === 'full'
              ? 'effects.full'
              : effectiveMode === 'lite'
                ? 'effects.lite'
                : 'effects.off',
          )}
        </span>
        {autoApplied ? (
          <span className="rounded-full border border-gold-400/25 bg-gold-400/10 px-2 py-0.5 font-medium text-gold-300">
            {t('effects.autoApplied')}
          </span>
        ) : (
          <span className="text-white/35">{t('effects.manual')}</span>
        )}
      </div>

      {autoApplied && autoReason ? (
        <p className="mt-2 rounded-xl border border-gold-400/15 bg-gold-400/[0.07] px-3 py-2 text-[11px] leading-relaxed text-gold-300/90">
          {t(autoReasonTranslationKey(autoReason))}
        </p>
      ) : null}
    </div>
  )
}
