import { useI18n } from '../i18n/I18nProvider'
import { BrandMark } from './BrandMark'
import { EffectsBadge } from './EffectsBadge'
import { LanguageToggle } from './LanguageToggle'

export function TopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useI18n()

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <BrandMark className="h-11 w-11 shrink-0 rounded-[14px] shadow-[0_10px_30px_-12px_rgba(75,227,176,0.55)]" />
        <div className="min-w-0">
          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.22em] text-mint-300/75">
            {t('app.offline')}
          </p>
          <h1 className="truncate text-[19px] font-bold leading-tight tracking-tight text-white">
            {t('app.name')}
          </h1>
          <p className="truncate text-[10px] font-medium text-white/45">
            {t('app.tagline')}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <EffectsBadge onOpenSettings={onOpenSettings} />
        <LanguageToggle />
      </div>
    </header>
  )
}
