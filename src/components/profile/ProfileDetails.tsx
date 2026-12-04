import { useRef, useState, type ChangeEvent } from 'react'
import {
  ImageValidationError,
  compressImageFile,
  estimateDataUrlBytes,
} from '../../domain/image'
import { PROFILE_DISPLAY_NAME_MAX, isValidDisplayName } from '../../domain/profile'
import { useI18n } from '../../i18n/I18nProvider'
import { useProfile } from '../../profile/ProfileProvider'
import { CameraIcon, ProfileIcon, TrashIcon } from '../Icons'
import { GlassCard } from '../GlassCard'
import {
  InlineNotice,
  ProfileSection,
  fieldLabelClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ProfileSection'

export function ProfileDetails() {
  const { t } = useI18n()
  const { profile, updateProfile } = useProfile()
  const fileInput = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(profile.displayName)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{
    tone: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  const nameValid = isValidDisplayName(name)

  function handleSave() {
    if (!nameValid) {
      setMessage({ tone: 'error', text: t('profile.displayNameInvalid') })
      return
    }
    updateProfile({ displayName: name.trim() })
    setMessage({ tone: 'success', text: t('profile.profileSaved') })
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setBusy(true)
    setMessage(null)
    try {
      const dataUrl = await compressImageFile(file)
      updateProfile({ avatarDataUrl: dataUrl })
      setMessage({ tone: 'success', text: t('profile.imageReady') })
    } catch (error) {
      const key =
        error instanceof ImageValidationError
          ? error.code === 'too-large'
            ? 'profile.imageTooLarge'
            : error.code === 'invalid-type'
              ? 'profile.imageInvalid'
              : 'profile.imageUnreadable'
          : 'profile.imageUnreadable'
      setMessage({ tone: 'error', text: t(key) })
    } finally {
      setBusy(false)
    }
  }

  const initial = (profile.displayName || 'A').trim().charAt(0).toUpperCase()
  const avatarKb = profile.avatarDataUrl
    ? Math.max(1, Math.round(estimateDataUrlBytes(profile.avatarDataUrl) / 1024))
    : 0

  return (
    <GlassCard className="p-4">
      <ProfileSection
        icon={<ProfileIcon className="h-4 w-4" />}
        title={t('profile.bodyTitle')}
        hint={t('profile.bodyHint')}
        tone="mint"
      >
        <div className="flex items-center gap-3">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-mint-400/25 via-violet-400/20 to-gold-400/20">
            {profile.avatarDataUrl ? (
              <img
                src={profile.avatarDataUrl}
                alt={t('profile.avatar')}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-bengali text-2xl font-bold text-white/80">
                {initial}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold text-white">
              {profile.displayName || t('profile.displayNamePlaceholder')}
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-white/40">
              {t('profile.avatarHint')}
              {avatarKb ? ` · ${avatarKb} KB` : ''}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={busy}
                className={primaryButtonClass}
              >
                <CameraIcon className="h-3.5 w-3.5" />
                {busy ? t('profile.working') : t('profile.uploadPhoto')}
              </button>
              {profile.avatarDataUrl ? (
                <button
                  type="button"
                  onClick={() => updateProfile({ avatarDataUrl: null })}
                  disabled={busy}
                  className={secondaryButtonClass}
                >
                  <TrashIcon className="h-3 w-3" />
                  {t('profile.removePhoto')}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <label className="mt-3 block">
          <span className={fieldLabelClass}>{t('profile.displayName')}</span>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              value={name}
              maxLength={PROFILE_DISPLAY_NAME_MAX}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('profile.displayNamePlaceholder')}
              className={inputClass}
            />
            <button
              type="button"
              onClick={handleSave}
              disabled={!nameValid}
              className={`${primaryButtonClass} shrink-0`}
            >
              {t('profile.saveProfile')}
            </button>
          </div>
        </label>

        {message ? (
          <InlineNotice tone={message.tone}>{message.text}</InlineNotice>
        ) : null}

        <p className="mt-2 text-[9.5px] leading-relaxed text-white/30">
          {t('profile.detailsPrivacy')}
        </p>
      </ProfileSection>
    </GlassCard>
  )
}
