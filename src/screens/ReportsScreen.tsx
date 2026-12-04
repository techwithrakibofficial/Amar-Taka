import { useI18n } from '../i18n/I18nProvider'
import { AppFooter } from '../components/AppFooter'
import { EmptyState } from '../components/EmptyState'
import { FeatureList } from '../components/FeatureList'
import { GlassCard } from '../components/GlassCard'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { ChartIcon } from '../components/Icons'

export function ReportsScreen() {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('reports.title')}
          subtitle={t('reports.subtitle')}
          badge={t('reports.badge')}
          icon={<ChartIcon className="h-5 w-5" />}
        />
      </Reveal>

      <Reveal delay={0.05}>
        <GlassCard>
          <EmptyState
            icon={<ChartIcon className="h-6 w-6" />}
            title={t('reports.emptyTitle')}
            body={t('reports.emptyBody')}
          />
        </GlassCard>
      </Reveal>

      <Reveal delay={0.1}>
        <GlassCard>
          <p className="px-4 pt-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
            {t('reports.badge')}
          </p>
          <div className="mt-1">
            <FeatureList
              items={['reports.f1', 'reports.f2', 'reports.f3', 'reports.f4']}
            />
          </div>
        </GlassCard>
      </Reveal>

      <AppFooter />
    </div>
  )
}
