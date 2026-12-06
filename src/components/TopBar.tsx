import { useI18n } from '../i18n/I18nProvider'
import { BrandMark } from './BrandMark'
import { EffectsBadge } from './EffectsBadge'
import { LanguageToggle } from './LanguageToggle'

export function TopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useI18n()

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 pt-1 pb-2">
      <div className="flex min-w-0 items-center gap-3">
        <BrandMark className="h-11 w-11 shrink-0 rounded-2xl shadow-[0_8px_24px_-6px_rgba(16,185,129,0.4)] ring-1 ring-white/15" />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-[9.5px] font-semibold uppercase tracking-[0.16em] text-mint-300/80">
            <span className="dot-live inline-block h-1.5 w-1.5 rounded-full bg-mint-400" />
            <span className="truncate">{t('app.offline')}</span>
          </p>
          <h1 className="truncate text-[18.5px] font-extrabold leading-tight tracking-tight text-white">
            {t('app.name')}
          </h1>
          <p className="truncate text-[10px] font-medium text-white/45">
            {t('app.tagline')}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
        <EffectsBadge onOpenSettings={onOpenSettings} />
        <LanguageToggle />
      </div>
    </header>
  )
}
