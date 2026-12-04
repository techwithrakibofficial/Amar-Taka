import { useI18n } from '../i18n/I18nProvider'
import { AppFooter } from '../components/AppFooter'
import { EmptyState } from '../components/EmptyState'
import { FeatureList } from '../components/FeatureList'
import { GlassCard } from '../components/GlassCard'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { LedgerIcon, WalletIcon } from '../components/Icons'

export function LedgerScreen() {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('ledger.title')}
          subtitle={t('ledger.subtitle')}
          badge={t('ledger.badge')}
          icon={<LedgerIcon className="h-5 w-5" />}
        />
      </Reveal>

      <Reveal delay={0.05}>
        <GlassCard>
          <EmptyState
            icon={<WalletIcon className="h-6 w-6" />}
            title={t('ledger.emptyTitle')}
            body={t('ledger.emptyBody')}
          />
        </GlassCard>
      </Reveal>

      <Reveal delay={0.1}>
        <GlassCard>
          <p className="px-4 pt-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
            {t('ledger.badge')}
          </p>
          <div className="mt-1">
            <FeatureList
              items={[
                'ledger.f1',
                'ledger.f2',
                'ledger.f3',
                'ledger.f4',
                'ledger.f5',
              ]}
            />
          </div>
        </GlassCard>
      </Reveal>

      <AppFooter />
    </div>
  )
}
