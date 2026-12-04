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
      className="fixed inset-x-0 bottom-0 z-30 safe-bottom"
    >
      <div className="mx-auto mb-2 w-[calc(100%-1.5rem)] max-w-md px-1">
        <div className="glass flex items-stretch justify-between gap-0.5 rounded-[1.35rem] p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = active === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center gap-1 rounded-[1rem] px-1 py-2 transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-white/45 hover:text-white/70'
                }`}
              >
                <span
                  className={`absolute inset-0 rounded-[1rem] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle at 50% 20%, rgba(75,227,176,0.22), rgba(139,92,246,0.10) 58%, transparent 80%)',
                    boxShadow: isActive
                      ? 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.07)'
                      : undefined,
                    transitionDuration: `${profile.transitionDuration * 1000}ms`,
                  }}
                  aria-hidden="true"
                />
                <Icon
                  className={`relative h-[20px] w-[20px] transition-transform duration-200 ${
                    isActive ? 'scale-105 text-mint-300' : ''
                  }`}
                />
                <span className="relative text-[9.5px] font-semibold tracking-wide">
                  {t(tab.label)}
                </span>
                {isActive ? (
                  <span className="absolute -top-px h-px w-7 rounded-full bg-gradient-to-r from-transparent via-mint-300 to-transparent" />
                ) : null}
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
