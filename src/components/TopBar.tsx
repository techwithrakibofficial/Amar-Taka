import { useI18n } from '../i18n/I18nProvider'
import { BrandMark } from './BrandMark'
import { EffectsBadge } from './EffectsBadge'
import { LanguageToggle } from './LanguageToggle'

export function TopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useI18n()

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 pt-1 pb-2">
      <div className="flex min-w-0 items-center gap-3">
        <BrandMark className="h-11 w-11 shrink-0 rounded-2xl shadow-[0_8px_24px_-6px_rgba(16,185,129,0.45)] ring-1 ring-white/15" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="truncate text-[18px] font-extrabold tracking-tight text-white">
              {t('app.name')}
            </h1>
            <span className="rounded-full bg-mint-500/15 px-2 py-0.5 text-[8.5px] font-bold tracking-wider text-mint-300 ring-1 ring-mint-400/30">
              PRO
            </span>
          </div>
          <p className="truncate text-[10.5px] font-medium text-white/50">
            {t('app.tagline')}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
        <EffectsBadge onOpenSettings={onOpenSettings} />
        <LanguageToggle />
      </div>
    </header>
  )
}
