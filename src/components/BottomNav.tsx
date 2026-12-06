import type { ReactNode } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { useEffects } from '../effects/EffectsProvider'
import {
  HomeIcon,
  LedgerIcon,
  ProfileIcon,
  ReportsIcon,
  SettingsIcon,
} from './Icons'

export type TabId = 'home' | 'ledger' | 'reports' | 'profile' | 'settings'

const TABS: Array<{
  id: TabId
  label:
    | 'nav.home'
    | 'nav.ledger'
    | 'nav.reports'
    | 'nav.profile'
    | 'nav.settings'
  icon: (props: { className?: string }) => ReactNode
}> = [
  { id: 'home', label: 'nav.home', icon: HomeIcon },
  { id: 'ledger', label: 'nav.ledger', icon: LedgerIcon },
  { id: 'reports', label: 'nav.reports', icon: ReportsIcon },
  { id: 'profile', label: 'nav.profile', icon: ProfileIcon },
  { id: 'settings', label: 'nav.settings', icon: SettingsIcon },
]

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId
  onChange: (tab: TabId) => void
}) {
  const { t } = useI18n()
  const { profile } = useEffects()

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 safe-bottom pointer-events-none"
    >
      <div className="mx-auto mb-2 w-[calc(100%-1.25rem)] max-w-md px-1 pointer-events-auto">
        <div className="flex items-center justify-between rounded-[1.6rem] border border-white/12 bg-night-900/90 p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.95)] backdrop-blur-2xl ring-1 ring-white/5">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = active === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 transition-all duration-200 active:scale-95 ${
                  isActive ? 'text-white font-bold' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/[0.12] to-white/[0.04] shadow-inner ring-1 ring-white/15"
                    style={{ transitionDuration: `${profile.transitionDuration * 1000}ms` }}
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`relative h-[20px] w-[20px] transition-transform duration-200 ${
                    isActive ? 'scale-110 text-mint-300 drop-shadow-[0_2px_8px_rgba(110,231,183,0.4)]' : ''
                  }`}
                />
                <span className="relative text-[9.5px] tracking-tight">
                  {t(tab.label)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
