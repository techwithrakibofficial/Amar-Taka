import { AppShell } from './AppShell'
import { EffectsProvider } from './effects/EffectsProvider'
import { I18nProvider } from './i18n/I18nProvider'

export default function App() {
  return (
    <I18nProvider>
      <EffectsProvider>
        <AppShell />
      </EffectsProvider>
    </I18nProvider>
  )
}
