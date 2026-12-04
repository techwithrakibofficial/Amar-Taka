import { useState, type ReactNode } from 'react'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import type { TranslationKey } from '../../i18n/translations'
import {
  CheckIcon,
  CloudIcon,
  FacebookIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  RefreshIcon,
} from '../Icons'
import { GlassCard } from '../GlassCard'
import {
  InlineNotice,
  ProfileSection,
  fieldLabelClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ProfileSection'

type EmailMode = 'signin' | 'signup'

function providerLabel(email: string | undefined, phone: string | undefined, t: (key: TranslationKey) => string) {
  if (email) return email
  if (phone) return phone
  return t('profile.guestTitle')
}

export function AccountSection() {
  const { t } = useI18n()
  const {
    status,
    user,
    configured,
    syncing,
    lastSyncedAt,
    syncError,
    signInEmail,
    signUpEmail,
    sendPhoneOtp,
    verifyPhoneOtp,
    signInFacebook,
    signOut,
    syncNow,
  } = useAuth()

  const [tab, setTab] = useState<'email' | 'phone'>('email')
  const [emailMode, setEmailMode] = useState<EmailMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'error' | 'info'; text: string } | null>(null)

  const authenticated = status === 'authenticated' && Boolean(user)

  async function run(action: () => Promise<{ error: string | null; needsConfirmation?: boolean }>, successKey?: TranslationKey) {
    setBusy(true)
    setMessage(null)
    try {
      const result = await action()
      if (result.error) {
        setMessage({ tone: 'error', text: result.error })
        return
      }
      if (result.needsConfirmation) {
        setMessage({ tone: 'info', text: t('profile.confirmEmail') })
        return
      }
      if (successKey) setMessage({ tone: 'success', text: t(successKey) })
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleEmailSubmit() {
    await run(
      () =>
        emailMode === 'signup'
          ? signUpEmail(email, password)
          : signInEmail(email, password),
    )
  }

  async function handleSendOtp() {
    const result = await (async () => {
      setBusy(true)
      setMessage(null)
      try {
        const outcome = await sendPhoneOtp(phone)
        if (!outcome.error) setOtpSent(true)
        return outcome
      } finally {
        setBusy(false)
      }
    })()

    if (result.error) {
      setMessage({ tone: 'error', text: result.error })
      return
    }
    setMessage({
      tone: 'success',
      text: t('profile.otpSent', { phone }),
    })
  }

  async function handleVerifyOtp() {
    await run(() => verifyPhoneOtp(phone, otp))
  }

  async function handleFacebook() {
    await run(() => signInFacebook())
  }

  let body: ReactNode

  if (!configured) {
    body = (
      <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
        <p className="text-[11px] font-semibold text-white/70">
          {t('profile.cloudOffTitle')}
        </p>
        <p className="mt-1 text-[10.5px] leading-relaxed text-white/45">
          {t('profile.cloudOffBody')}
        </p>
      </div>
    )
  } else if (authenticated && user) {
    body = (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-mint-400/30 bg-mint-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-mint-300">
            <CheckIcon className="h-2.5 w-2.5" />
            {t('profile.onlineBadge')}
          </span>
          <span className="text-[11px] text-white/60">
            {t('profile.signedInAs', {
              name: providerLabel(user.email, user.phone, t),
            })}
          </span>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-[10.5px] leading-relaxed text-white/50">
          <p>{t('profile.syncDescription')}</p>
          <p className="mt-1 text-white/40">
            {syncing
              ? t('profile.syncing')
              : lastSyncedAt
                ? t('profile.syncedAt', {
                    time: new Date(lastSyncedAt).toLocaleTimeString(),
                  })
                : t('profile.syncGuest')}
          </p>
          {syncError ? (
            <p className="mt-1 text-rose-300">
              {t('profile.syncError', { message: syncError })}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void syncNow()}
            disabled={syncing}
            className={primaryButtonClass}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            {syncing ? t('profile.syncing') : t('profile.syncNow')}
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className={secondaryButtonClass}
          >
            {t('profile.signOut')}
          </button>
        </div>
      </div>
    )
  } else {
    body = (
      <div className="space-y-3">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
          <p className="text-[11px] font-semibold text-white/70">
            {t('profile.guestTitle')}
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-white/45">
            {t('profile.guestBody')}
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(['email', 'phone'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id)
                setMessage(null)
              }}
              aria-pressed={tab === id}
              className={`flex-1 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold transition-colors ${
                tab === id
                  ? 'bg-mint-400/15 text-mint-300'
                  : 'text-white/45 hover:text-white/70'
              }`}
            >
              {id === 'email' ? t('profile.emailTab') : t('profile.phoneTab')}
            </button>
          ))}
        </div>

        {tab === 'email' ? (
          <div className="space-y-2.5">
            <label className="block">
              <span className={fieldLabelClass}>{t('profile.email')}</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('profile.emailPlaceholder')}
                className={`mt-1 ${inputClass}`}
              />
            </label>
            <label className="block">
              <span className={fieldLabelClass}>{t('profile.password')}</span>
              <input
                type="password"
                autoComplete={emailMode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t('profile.passwordPlaceholder')}
                className={`mt-1 ${inputClass}`}
              />
            </label>
            <p className="text-[9.5px] leading-relaxed text-white/35">
              {t('profile.passwordHint')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleEmailSubmit()}
                disabled={busy || !email.trim() || password.length < 6}
                className={primaryButtonClass}
              >
                <MailIcon className="h-3.5 w-3.5" />
                {busy
                  ? t('profile.working')
                  : emailMode === 'signup'
                    ? t('profile.createAccount')
                    : t('profile.signIn')}
              </button>
              <button
                type="button"
                onClick={() =>
                  setEmailMode((mode) => (mode === 'signin' ? 'signup' : 'signin'))
                }
                className={secondaryButtonClass}
              >
                {emailMode === 'signin'
                  ? t('profile.signUp')
                  : t('profile.signIn')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <label className="block">
              <span className={fieldLabelClass}>{t('profile.phone')}</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value)
                  setOtpSent(false)
                }}
                placeholder={t('profile.phonePlaceholder')}
                className={`mt-1 ${inputClass}`}
              />
            </label>

            {otpSent ? (
              <label className="block">
                <span className={fieldLabelClass}>{t('profile.otp')}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                  placeholder={t('profile.otpPlaceholder')}
                  className={`mt-1 ${inputClass}`}
                />
              </label>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {!otpSent ? (
                <button
                  type="button"
                  onClick={() => void handleSendOtp()}
                  disabled={busy || !phone.trim()}
                  className={primaryButtonClass}
                >
                  <PhoneIcon className="h-3.5 w-3.5" />
                  {busy ? t('profile.working') : t('profile.sendOtp')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handleVerifyOtp()}
                    disabled={busy || otp.trim().length < 4}
                    className={primaryButtonClass}
                  >
                    {busy ? t('profile.working') : t('profile.verifyOtp')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false)
                      setOtp('')
                    }}
                    className={secondaryButtonClass}
                  >
                    {t('profile.changeNumber')}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-[9px] uppercase tracking-wider text-white/25">
            2FA
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={() => void handleFacebook()}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#1877f2]/30 bg-[#1877f2]/12 px-3 py-2.5 text-[11.5px] font-semibold text-[#8ab8f8] transition-colors hover:bg-[#1877f2]/18 disabled:opacity-45"
        >
          <FacebookIcon className="h-3.5 w-3.5" />
          {t('profile.continueFacebook')}
        </button>
        <p className="text-center text-[9px] text-white/30">
          {t('profile.facebookHint')}
        </p>
      </div>
    )
  }

  return (
    <GlassCard className="p-4">
      <ProfileSection
        icon={<CloudIcon className="h-4 w-4" />}
        title={t('profile.accountTitle')}
        hint={t('profile.accountHint')}
        tone="violet"
        badge={
          configured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-wide text-white/45">
              <LockIcon className="h-2.5 w-2.5" />
              Supabase
            </span>
          ) : undefined
        }
      >
        {body}
        {message ? <InlineNotice tone={message.tone}>{message.text}</InlineNotice> : null}
      </ProfileSection>
    </GlassCard>
  )
}
