import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../../auth/AuthProvider'
import {
  buildOtpAuthUri,
  consumeRecoveryCode,
  formatRecoveryCode,
  generateRecoveryCodeSet,
  generateTotpSecret,
  parseTotpSetupInput,
  verifyTotpCode,
  type OtpAuthParams,
} from '../../domain/totp'
import { remainingRecoveryCodes, type RecoveryCodeSet } from '../../domain/security'
import { useI18n } from '../../i18n/I18nProvider'
import { useProfile } from '../../profile/ProfileProvider'
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  KeyIcon,
  LockIcon,
  MailIcon,
  RefreshIcon,
} from '../Icons'
import { GlassCard } from '../GlassCard'
import {
  InlineNotice,
  ProfileSection,
  dangerButtonClass,
  fieldLabelClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ProfileSection'

interface SecurityFeedback {
  tone: 'success' | 'error' | 'info'
  text: string
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Fall through to the legacy path below.
  }

  try {
    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const copied = document.execCommand('copy')
    area.remove()
    return copied
  } catch {
    return false
  }
}

function downloadCodes(codes: string[]) {
  const content = [
    'Amar Taka — Two-factor recovery codes',
    'Each code can be used once. Keep this file offline.',
    '',
    ...codes.map((code) => formatRecoveryCode(code)),
  ].join('\n')
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url =
    typeof URL.createObjectURL === 'function'
      ? URL.createObjectURL(blob)
      : `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`
  const link = document.createElement('a')
  link.href = url
  link.download = 'amar-taka-recovery-codes.txt'
  document.body.appendChild(link)
  link.click()
  link.remove()
  if (typeof URL.revokeObjectURL === 'function') {
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}

export function SecuritySection() {
  const { t } = useI18n()
  const { user, status, configured, sendEmailOtp, verifyEmailOtp } = useAuth()
  const { profile, security, enableTotp, disableTotp, replaceRecoveryCodes, markEmailOtpVerified } =
    useProfile()

  const [setup, setSetup] = useState<OtpAuthParams | null>(null)
  const [manualMode, setManualMode] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [disableCode, setDisableCode] = useState('')
  const [confirmingDisable, setConfirmingDisable] = useState(false)
  const [newCodes, setNewCodes] = useState<string[] | null>(null)
  const [feedback, setFeedback] = useState<SecurityFeedback | null>(null)

  const [email, setEmail] = useState('')
  const [emailOtp, setEmailOtp] = useState('')
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [emailBusy, setEmailBusy] = useState(false)
  const [emailFeedback, setEmailFeedback] = useState<SecurityFeedback | null>(null)

  const account = profile.displayName.trim() || user?.email || user?.phone || 'Amar Taka'
  const issuer = 'Amar Taka'
  const totp = security.totp

  function startSetup() {
    const secret = generateTotpSecret()
    const params: OtpAuthParams = {
      issuer,
      account,
      secret,
      digits: 6,
      period: 30,
      algorithm: 'SHA1',
    }
    setSetup(params)
    setManualMode(false)
    setCodeInput('')
    setFeedback(null)
    setNewCodes(null)
  }

  function useManualSecret() {
    try {
      const params = parseTotpSetupInput(manualInput, { issuer, account })
      setSetup(params)
      setManualMode(false)
      setCodeInput('')
      setFeedback(null)
    } catch {
      setFeedback({ tone: 'error', text: t('profile.totpInvalid') })
    }
  }

  function verifyAndEnable() {
    if (!setup) return
    const result = verifyTotpCode(setup.secret, codeInput, Date.now(), 1, {
      digits: setup.digits,
      period: setup.period,
    })
    if (!result.valid) {
      setFeedback({ tone: 'error', text: t('profile.totpInvalid') })
      return
    }

    const generated = generateRecoveryCodeSet()
    enableTotp({
      secret: setup.secret,
      issuer: setup.issuer,
      account: setup.account,
      digits: setup.digits,
      period: setup.period,
      algorithm: setup.algorithm,
      recovery: generated.set,
    })
    setNewCodes(generated.codes)
    setSetup(null)
    setCodeInput('')
    setFeedback({ tone: 'success', text: t('profile.totpEnabled') })
  }

  function regenerateCodes() {
    if (!totp) return
    const generated = generateRecoveryCodeSet()
    replaceRecoveryCodes(generated.set)
    setNewCodes(generated.codes)
    setFeedback({ tone: 'success', text: t('profile.recoveryReady') })
  }

  function confirmDisable() {
    if (!totp) return

    const totpCheck = verifyTotpCode(totp.secret, disableCode, Date.now(), 1, {
      digits: totp.digits,
      period: totp.period,
    })

    if (totpCheck.valid) {
      disableTotp()
      setConfirmingDisable(false)
      setDisableCode('')
      setNewCodes(null)
      setFeedback({ tone: 'success', text: t('profile.totpDisabled') })
      return
    }

    const recovery = consumeRecoveryCode(disableCode, totp.recovery)
    if (recovery.valid) {
      const updated: RecoveryCodeSet = recovery.set
      replaceRecoveryCodes(updated)
      disableTotp()
      setConfirmingDisable(false)
      setDisableCode('')
      setNewCodes(null)
      setFeedback({ tone: 'success', text: t('profile.recoveryUsed') })
      return
    }

    setFeedback({ tone: 'error', text: t('profile.recoveryInvalid') })
  }

  async function handleCopy(value: string, successText: string) {
    const copied = await copyText(value)
    setFeedback(
      copied
        ? { tone: 'success', text: successText }
        : { tone: 'error', text: t('profile.imageUnreadable') },
    )
  }

  async function handleSendEmailOtp() {
    const target = email.trim() || user?.email || ''
    setEmailBusy(true)
    setEmailFeedback(null)
    try {
      const result = await sendEmailOtp(target)
      if (result.error) {
        setEmailFeedback({ tone: 'error', text: result.error })
        return
      }
      setEmailOtpSent(true)
      setEmailFeedback({
        tone: 'success',
        text: t('profile.emailOtpSent', { email: target }),
      })
    } finally {
      setEmailBusy(false)
    }
  }

  async function handleVerifyEmailOtp() {
    const target = email.trim() || user?.email || ''
    setEmailBusy(true)
    setEmailFeedback(null)
    try {
      const result = await verifyEmailOtp(target, emailOtp)
      if (result.error) {
        setEmailFeedback({ tone: 'error', text: result.error })
        return
      }
      markEmailOtpVerified()
      setEmailOtpSent(false)
      setEmailOtp('')
      setEmailFeedback({ tone: 'success', text: t('profile.emailOtpVerified') })
    } finally {
      setEmailBusy(false)
    }
  }

  const setupUri = setup
    ? buildOtpAuthUri({
        issuer: setup.issuer,
        account: setup.account,
        secret: setup.secret,
        digits: setup.digits,
        period: setup.period,
        algorithm: setup.algorithm,
      })
    : ''

  const canUseEmailOtp = configured && status === 'authenticated' && Boolean(user?.email)

  return (
    <GlassCard className="p-4">
      <ProfileSection
        icon={<LockIcon className="h-4 w-4" />}
        title={t('profile.securityTitle')}
        hint={t('profile.securityHint')}
        tone="rose"
        badge={
          <span
            className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${
              totp
                ? 'border-mint-400/30 bg-mint-400/10 text-mint-300'
                : 'border-white/10 bg-white/[0.05] text-white/40'
            }`}
          >
            {totp ? t('profile.totpOn') : t('profile.totpOff')}
          </span>
        }
      >
        {!totp ? (
          <div className="space-y-2.5">
            <p className="text-[10.5px] leading-relaxed text-white/45">
              {t('profile.totpSetupHint')}
            </p>

            {!setup ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={startSetup}
                    className={primaryButtonClass}
                  >
                    <KeyIcon className="h-3.5 w-3.5" />
                    {t('profile.totpStart')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualMode((value) => !value)}
                    className={secondaryButtonClass}
                  >
                    {manualMode
                      ? t('profile.totpUseQr')
                      : t('profile.totpUseManual')}
                  </button>
                </div>

                {manualMode ? (
                  <div className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                    <p className="text-[10px] text-white/40">
                      {t('profile.totpManualHint')}
                    </p>
                    <input
                      type="text"
                      value={manualInput}
                      onChange={(event) => setManualInput(event.target.value)}
                      placeholder={t('profile.totpManualPlaceholder')}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={useManualSecret}
                      disabled={!manualInput.trim()}
                      className={primaryButtonClass}
                    >
                      {t('profile.totpUseManual')}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="space-y-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
                <p className="text-[10.5px] font-semibold text-white/70">
                  {t('profile.totpScan')}
                </p>
                <div className="flex justify-center rounded-xl bg-white p-2.5">
                  <QRCodeSVG value={setupUri} size={148} marginSize={0} />
                </div>
                <p className="text-[9.5px] leading-relaxed text-white/35">
                  {t('profile.totpScanHint')}
                </p>

                <div>
                  <span className={fieldLabelClass}>{t('profile.totpSecret')}</span>
                  <div className="mt-1 flex gap-2">
                    <code className="min-w-0 flex-1 overflow-x-auto rounded-xl border border-white/10 bg-black/25 px-2.5 py-2 font-mono text-[10px] tracking-wide text-mint-300">
                      {setup.secret}
                    </code>
                    <button
                      type="button"
                      aria-label={t('profile.copy')}
                      onClick={() => void handleCopy(setup.secret, t('profile.copied'))}
                      className={`${secondaryButtonClass} shrink-0 px-2.5`}
                    >
                      <CopyIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <label className="block">
                  <span className={fieldLabelClass}>{t('profile.totpCode')}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={codeInput}
                    onChange={(event) => setCodeInput(event.target.value)}
                    placeholder={t('profile.totpCodePlaceholder')}
                    className={`mt-1 ${inputClass}`}
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={verifyAndEnable}
                    disabled={codeInput.replace(/\s/g, '').length < 6}
                    className={primaryButtonClass}
                  >
                    <CheckIcon className="h-3.5 w-3.5" />
                    {t('profile.totpVerify')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSetup(null)
                      setCodeInput('')
                    }}
                    className={secondaryButtonClass}
                  >
                    {t('profile.totpCancel')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="rounded-xl border border-mint-400/20 bg-mint-400/[0.06] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-mint-300">
                <CheckIcon className="h-3.5 w-3.5" />
                {t('profile.totpOn')}
              </p>
              <p className="mt-1 text-[10px] text-white/45">
                {t('profile.totpIssuer')}: {totp.issuer} · {t('profile.totpAccount')}: {totp.account}
              </p>
              <p className="mt-1 text-[10px] text-white/40">
                {t('profile.recoveryRemaining', {
                  count: remainingRecoveryCodes(totp),
                })}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={regenerateCodes}
                className={primaryButtonClass}
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                {t('profile.recoveryRegenerate')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingDisable((value) => !value)
                  setDisableCode('')
                }}
                className={dangerButtonClass}
              >
                {t('profile.totpDisable')}
              </button>
            </div>

            {confirmingDisable ? (
              <div className="space-y-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-3">
                <p className="text-[10px] leading-relaxed text-white/50">
                  {t('profile.totpDisableHint')}
                </p>
                <input
                  type="text"
                  value={disableCode}
                  onChange={(event) => setDisableCode(event.target.value)}
                  placeholder={t('profile.recoveryUsePlaceholder')}
                  className={inputClass}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={confirmDisable}
                    disabled={!disableCode.trim()}
                    className={dangerButtonClass}
                  >
                    {t('profile.totpConfirm')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingDisable(false)
                      setDisableCode('')
                    }}
                    className={secondaryButtonClass}
                  >
                    {t('profile.totpCancel')}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {newCodes ? (
          <div className="mt-3 rounded-2xl border border-gold-400/25 bg-gold-400/[0.06] p-3">
            <p className="text-[11px] font-semibold text-gold-300">
              {t('profile.recoveryTitle')}
            </p>
            <p className="mt-0.5 text-[9.5px] leading-relaxed text-gold-200/60">
              {t('profile.recoverySave')}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {newCodes.map((code) => (
                <code
                  key={code}
                  className="rounded-lg border border-white/10 bg-black/25 px-2 py-1.5 text-center font-mono text-[10.5px] tracking-wider text-white/85"
                >
                  {formatRecoveryCode(code)}
                </code>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    newCodes.map(formatRecoveryCode).join('\n'),
                    t('profile.recoveryCopied'),
                  )
                }
                className={secondaryButtonClass}
              >
                <CopyIcon className="h-3 w-3" />
                {t('profile.copy')}
              </button>
              <button
                type="button"
                onClick={() => downloadCodes(newCodes)}
                className={secondaryButtonClass}
              >
                <DownloadIcon className="h-3 w-3" />
                {t('profile.recoveryDownload')}
              </button>
              <button
                type="button"
                onClick={() => setNewCodes(null)}
                className={primaryButtonClass}
              >
                {t('profile.recoveryDismiss')}
              </button>
            </div>
          </div>
        ) : null}

        {feedback ? (
          <InlineNotice tone={feedback.tone}>{feedback.text}</InlineNotice>
        ) : null}

        <p className="mt-2 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-white/30">
          <LockIcon className="mt-0.5 h-3 w-3 shrink-0 text-rose-300/60" />
          {t('profile.securityLocalOnly')}
        </p>

        <div className="mt-3 border-t border-white/[0.07] pt-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
            <MailIcon className="h-3.5 w-3.5 text-violet-300" />
            {t('profile.emailOtpTitle')}
          </p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-white/40">
            {t('profile.emailOtpHint')}
          </p>

          {!configured ? (
            <p className="mt-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[10px] text-white/40">
              {t('profile.emailOtpUnavailable')}
            </p>
          ) : !canUseEmailOtp ? (
            <p className="mt-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[10px] text-white/40">
              {t('profile.emailOtpRequiresAccount')}
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              <input
                type="email"
                inputMode="email"
                value={email || user?.email || ''}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('profile.emailPlaceholder')}
                className={inputClass}
              />
              {emailOtpSent ? (
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={emailOtp}
                  onChange={(event) => setEmailOtp(event.target.value)}
                  placeholder={t('profile.emailOtpCode')}
                  className={inputClass}
                />
              ) : null}
              <div className="flex flex-wrap gap-2">
                {!emailOtpSent ? (
                  <button
                    type="button"
                    onClick={() => void handleSendEmailOtp()}
                    disabled={emailBusy}
                    className={primaryButtonClass}
                  >
                    <MailIcon className="h-3.5 w-3.5" />
                    {emailBusy ? t('profile.working') : t('profile.emailOtpSend')}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleVerifyEmailOtp()}
                      disabled={emailBusy || emailOtp.trim().length < 4}
                      className={primaryButtonClass}
                    >
                      {emailBusy
                        ? t('profile.working')
                        : t('profile.emailOtpVerify')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailOtpSent(false)
                        setEmailOtp('')
                      }}
                      className={secondaryButtonClass}
                    >
                      {t('profile.totpCancel')}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {emailFeedback ? (
            <InlineNotice tone={emailFeedback.tone}>
              {emailFeedback.text}
            </InlineNotice>
          ) : null}

          {security.emailOtpVerifiedAt ? (
            <p className="mt-2 text-[9.5px] text-mint-300/70">
              {t('profile.emailOtpVerified')}
            </p>
          ) : null}
        </div>
      </ProfileSection>
    </GlassCard>
  )
}
