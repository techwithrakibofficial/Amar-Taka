import { AuthProvider } from './auth/AuthProvider'
import { AppShell } from './AppShell'
import { LedgerProvider } from './data/LedgerProvider'
import { EffectsProvider } from './effects/EffectsProvider'
import { I18nProvider } from './i18n/I18nProvider'
import { ProfileProvider } from './profile/ProfileProvider'
import { AppLockGate } from './components/AppLockGate'
import { UpdateModal } from './components/UpdateModal'

export default function App() {
  return (
    <I18nProvider>
      <EffectsProvider>
        <LedgerProvider>
          <AuthProvider>
            <ProfileProvider>
              <AppLockGate>
                <AppShell />
              </AppLockGate>
              <UpdateModal />
            </ProfileProvider>
          </AuthProvider>
        </LedgerProvider>
      </EffectsProvider>
    </I18nProvider>
  )
}
