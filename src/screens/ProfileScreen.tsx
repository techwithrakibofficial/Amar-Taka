import { AppFooter } from '../components/AppFooter'
import { PageHeader } from '../components/PageHeader'
import { ProfileIcon } from '../components/Icons'
import { Reveal } from '../components/Reveal'
import { AccountSection } from '../components/profile/AccountSection'
import { PhoneDirectory } from '../components/profile/PhoneDirectory'
import { ProfileDetails } from '../components/profile/ProfileDetails'
import { SecuritySection } from '../components/profile/SecuritySection'
import { SocialDirectory } from '../components/profile/SocialDirectory'
import { useI18n } from '../i18n/I18nProvider'

export function ProfileScreen() {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('profile.title')}
          subtitle={t('profile.subtitle')}
          badge={t('profile.badge')}
          icon={<ProfileIcon className="h-5 w-5" />}
        />
      </Reveal>

      <Reveal delay={0.04}>
        <AccountSection />
      </Reveal>

      <Reveal delay={0.08}>
        <ProfileDetails />
      </Reveal>

      <Reveal delay={0.12}>
        <PhoneDirectory />
      </Reveal>

      <Reveal delay={0.16}>
        <SocialDirectory />
      </Reveal>

      <Reveal delay={0.2}>
        <SecuritySection />
      </Reveal>

      <AppFooter />
    </div>
  )
}
