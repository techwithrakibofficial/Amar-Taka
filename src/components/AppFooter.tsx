import { useI18n } from '../i18n/I18nProvider'

export function AppFooter() {
  const { t } = useI18n()

  return (
    <footer className="mt-8 pb-2 text-center">
      <p className="text-[11px] text-white/35">{t('home.footer')}</p>
      <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[10px] text-white/30">
        <span>{t('footer.madeBy')}</span>
        <span className="font-semibold text-white/50">{t('app.developer')}</span>
        <span aria-hidden="true">·</span>
        <span>{t('app.version')}</span>
      </div>
    </footer>
  )
}
