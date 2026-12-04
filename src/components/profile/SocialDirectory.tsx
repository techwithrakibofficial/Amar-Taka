import { useState, type ReactNode } from 'react'
import {
  SOCIAL_PLATFORMS,
  type SocialPlatform,
} from '../../domain/profile'
import { useI18n } from '../../i18n/I18nProvider'
import type { TranslationKey } from '../../i18n/translations'
import { useProfile } from '../../profile/ProfileProvider'
import {
  FacebookIcon,
  LinkIcon,
  TelegramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from '../Icons'
import { GlassCard } from '../GlassCard'
import {
  ProfileSection,
  VerifiedBadge,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ProfileSection'

const PLATFORM_META: Record<
  SocialPlatform,
  {
    label: TranslationKey
    icon: (props: { className?: string }) => ReactNode
    tone: string
  }
> = {
  facebook: {
    label: 'profile.facebook',
    icon: FacebookIcon,
    tone: 'border-[#1877f2]/25 bg-[#1877f2]/10 text-[#8ab8f8]',
  },
  whatsapp: {
    label: 'profile.whatsapp',
    icon: WhatsAppIcon,
    tone: 'border-[#25d366]/25 bg-[#25d366]/10 text-[#8ce8b0]',
  },
  telegram: {
    label: 'profile.telegram',
    icon: TelegramIcon,
    tone: 'border-[#2aabee]/25 bg-[#2aabee]/10 text-[#8ed3f7]',
  },
  tiktok: {
    label: 'profile.tiktok',
    icon: TikTokIcon,
    tone: 'border-white/20 bg-white/[0.06] text-white/80',
  },
}

export function SocialDirectory() {
  const { t } = useI18n()
  const { profile, setSocial, removeSocial } = useProfile()
  const [drafts, setDrafts] = useState<Record<SocialPlatform, string>>(
    () =>
      SOCIAL_PLATFORMS.reduce(
        (result, platform) => {
          result[platform] = ''
          return result
        },
        {} as Record<SocialPlatform, string>,
      ),
  )
  const [errors, setErrors] = useState<Partial<Record<SocialPlatform, string>>>({})
  const [saved, setSaved] = useState<SocialPlatform | null>(null)

  function handleSave(platform: SocialPlatform) {
    const result = setSocial(platform, drafts[platform])
    if (!result.ok) {
      setErrors((current) => ({
        ...current,
        [platform]: t('profile.socialInvalid'),
      }))
      setSaved(null)
      return
    }

    setErrors((current) => ({ ...current, [platform]: undefined }))
    setDrafts((current) => ({ ...current, [platform]: '' }))
    setSaved(platform)
  }

  function handleRemove(platform: SocialPlatform) {
    removeSocial(platform)
    setSaved(null)
    setErrors((current) => ({ ...current, [platform]: undefined }))
  }

  return (
    <GlassCard className="p-4">
      <ProfileSection
        icon={<LinkIcon className="h-4 w-4" />}
        title={t('profile.socialTitle')}
        hint={t('profile.socialHint')}
        tone="violet"
      >
        <div className="space-y-2.5">
          {SOCIAL_PLATFORMS.map((platform) => {
            const meta = PLATFORM_META[platform]
            const link = profile.socials[platform]
            const Icon = meta.icon
            return (
              <div
                key={platform}
                className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${meta.tone}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[11.5px] font-semibold text-white">
                      {t(meta.label)}
                    </span>
                    {link.url ? (
                      <VerifiedBadge label={t('profile.verified')} />
                    ) : null}
                  </div>
                  {link.url ? (
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="shrink-0 text-[9.5px] font-semibold text-mint-300/80 hover:text-mint-300"
                    >
                      {t('profile.openLink')}
                    </a>
                  ) : (
                    <span className="shrink-0 text-[9px] text-white/25">
                      {t('profile.notVerified')}
                    </span>
                  )}
                </div>

                {link.url ? (
                  <p className="mt-1.5 truncate rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1.5 text-[10px] text-white/55">
                    {link.handle}
                  </p>
                ) : null}

                <div className="mt-2 flex gap-2">
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">{t(meta.label)}</span>
                    <input
                      type="text"
                      value={drafts[platform]}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [platform]: event.target.value,
                        }))
                      }
                      placeholder={t('profile.socialPlaceholder')}
                      className={inputClass}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleSave(platform)}
                    disabled={!drafts[platform].trim()}
                    className={`${primaryButtonClass} shrink-0`}
                  >
                    {t('profile.socialSave')}
                  </button>
                  {link.url ? (
                    <button
                      type="button"
                      onClick={() => handleRemove(platform)}
                      className={`${secondaryButtonClass} shrink-0 px-2.5`}
                    >
                      {t('profile.socialRemove')}
                    </button>
                  ) : null}
                </div>

                {errors[platform] ? (
                  <p role="alert" className="mt-1.5 text-[10px] text-rose-300">
                    {errors[platform]}
                  </p>
                ) : saved === platform ? (
                  <p className="mt-1.5 text-[10px] text-mint-300">
                    {t('profile.socialSaved')}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      </ProfileSection>
    </GlassCard>
  )
}
