import type { ReactNode } from 'react'
import { isSupabaseConfigured } from '../config/env'
import { useI18n } from '../i18n/I18nProvider'
import type { Language } from '../i18n/translations'
import { AppFooter } from '../components/AppFooter'
import { EffectsControl } from '../components/EffectsControl'
import { GlassCard } from '../components/GlassCard'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import {
  CheckIcon,
  GlobeIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
} from '../components/Icons'

export function SettingsScreen() {
  const { t, lang, setLang, languages } = useI18n()
  const languageIds = Object.keys(languages) as Language[]

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('settings.title')}
          subtitle={t('settings.subtitle')}
          icon={<SettingsIcon className="h-5 w-5" />}
        />
      </Reveal>

      <Reveal delay={0.05}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<GlobeIcon className="h-4 w-4" />}
            title={t('settings.language')}
            hint={t('settings.languageHint')}
            tone="mint"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            {languageIds.map((id) => {
              const selected = lang === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLang(id)}
                  aria-pressed={selected}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-all active:scale-[0.98] ${
                    selected
                      ? 'border-mint-400/45 bg-mint-400/10 text-white'
                      : 'border-white/10 bg-white/[0.035] text-white/60 hover:border-white/20'
                  }`}
                >
                  <span className={id === 'bn' ? 'font-bengali text-[14px] font-semibold' : 'text-[14px] font-semibold'}>
                    {languages[id]}
                  </span>
                  {selected ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-mint-400/20 text-mint-300">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.1}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<SparklesIcon className="h-4 w-4" />}
            title={t('settings.effects')}
            hint={t('settings.effectsHint')}
            tone="violet"
          />
          <div className="mt-3">
            <EffectsControl />
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.15}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<ShieldIcon className="h-4 w-4" />}
            title={t('settings.privacyTitle')}
            hint={t('settings.privacyBody')}
            tone="mint"
          />
        </GlassCard>
      </Reveal>

      <Reveal delay={0.2}>
        <GlassCard className="p-4">
          <h3 className="text-[13px] font-semibold text-white">{t('settings.about')}</h3>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
            {t('settings.aboutBody')}
          </p>
          <dl className="mt-3 space-y-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-[10.5px]">
            <InfoRow label={t('settings.package')} value="com.techsomadhan.amartaka" />
            <InfoRow label={t('settings.developer')} value={t('app.developer')} />
            <InfoRow label={t('settings.version')} value="1.0.0" />
            <InfoRow
              label={t('settings.cloud')}
              value={
                isSupabaseConfigured
                  ? t('settings.cloudReady')
                  : t('settings.cloudOff')
              }
            />
          </dl>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-white/40">{t('settings.module')}</span>
              <span className="font-semibold text-mint-300">
                {t('settings.moduleValue')}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-mint-500 via-mint-300 to-violet-400"
                style={{ width: '20%' }}
              />
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <AppFooter />
    </div>
  )
}

function SectionHeading({
  icon,
  title,
  hint,
  tone,
}: {
  icon: ReactNode
  title: string
  hint: string
  tone: 'mint' | 'violet'
}) {
  const toneClass =
    tone === 'mint'
      ? 'border-mint-400/25 bg-mint-400/10 text-mint-300'
      : 'border-violet-400/25 bg-violet-400/10 text-violet-300'

  return (
    <div className="flex items-start gap-2.5">
      <span
        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${toneClass}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="text-[13px] font-semibold text-white">{title}</h3>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/40">{hint}</p>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-white/40">{label}</dt>
      <dd className="truncate font-medium text-white/75">{value}</dd>
    </div>
  )
}
