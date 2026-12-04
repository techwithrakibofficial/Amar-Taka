import { motion } from 'framer-motion'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AmbientBackground } from './components/AmbientBackground'
import { BottomNav, type TabId } from './components/BottomNav'
import { TopBar } from './components/TopBar'
import { useEffects } from './effects/EffectsProvider'
import { useI18n } from './i18n/I18nProvider'
import type { TransactionType } from './domain/types'
import { HomeScreen } from './screens/HomeScreen'
import { LedgerScreen } from './screens/LedgerScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { ReportsScreen } from './screens/ReportsScreen'
import { SettingsScreen } from './screens/SettingsScreen'

export function AppShell() {
  const [tab, setTab] = useState<TabId>('home')
  const [ledgerIntent, setLedgerIntent] = useState<TransactionType | null>(null)
  const { profile } = useEffects()
  const { t } = useI18n()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [tab])

  const navigate = useCallback((nextTab: TabId, action?: TransactionType) => {
    if (nextTab === 'ledger') setLedgerIntent(action ?? null)
    setTab(nextTab)
  }, [])

  const consumeLedgerIntent = useCallback(() => setLedgerIntent(null), [])

  const screens: Record<TabId, ReactNode> = {
    home: <HomeScreen onNavigate={navigate} />,
    ledger: (
      <LedgerScreen
        initialAction={ledgerIntent}
        onActionConsumed={consumeLedgerIntent}
      />
    ),
    reports: <ReportsScreen />,
    profile: <ProfileScreen />,
    settings: <SettingsScreen />,
  }

  const navKeys = {
    home: 'nav.home',
    ledger: 'nav.ledger',
    reports: 'nav.reports',
    profile: 'nav.profile',
    settings: 'nav.settings',
  } as const

  return (
    <>
      <AmbientBackground />
      <div className="screen safe-top">
        <TopBar onOpenSettings={() => setTab('settings')} />

        <main className="mx-auto mt-5 w-full max-w-3xl pb-4">
          <motion.div
            key={tab}
            initial={profile.animate ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: profile.transitionDuration,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {screens[tab]}
          </motion.div>
        </main>
      </div>

      <BottomNav active={tab} onChange={setTab} />

      <span className="sr-only" aria-live="polite">
        {t(navKeys[tab])}
      </span>
    </>
  )
}
