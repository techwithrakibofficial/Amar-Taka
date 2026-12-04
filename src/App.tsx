import { AppShell } from './AppShell'
import { LedgerProvider } from './data/LedgerProvider'
import { EffectsProvider } from './effects/EffectsProvider'
import { I18nProvider } from './i18n/I18nProvider'

export default function App() {
  return (
    <I18nProvider>
      <EffectsProvider>
        <LedgerProvider>
          <AppShell />
        </LedgerProvider>
      </EffectsProvider>
    </I18nProvider>
  )
}
