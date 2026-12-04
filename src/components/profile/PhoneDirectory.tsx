import { useState } from 'react'
import {
  PHONE_LABEL_MAX,
  PHONE_NOTE_MAX,
  formatPhoneForDisplay,
  type PhoneDraft,
  type PhoneValidationIssue,
} from '../../domain/profile'
import { useI18n } from '../../i18n/I18nProvider'
import type { TranslationKey } from '../../i18n/translations'
import { useProfile } from '../../profile/ProfileProvider'
import { PencilIcon, PhoneIcon, PlusIcon, TrashIcon } from '../Icons'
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

const EMPTY_DRAFT: PhoneDraft = {
  number: '',
  labelEn: '',
  labelBn: '',
  note: '',
}

const ISSUE_KEYS: Record<PhoneValidationIssue, TranslationKey> = {
  'invalid-number': 'profile.phoneInvalid',
  'label-en-required': 'profile.phoneLabelRequired',
  'label-bn-required': 'profile.phoneLabelBnRequired',
  'label-too-long': 'profile.phoneLabelTooLong',
  'note-too-long': 'profile.phoneNoteTooLong',
  'duplicate-number': 'profile.phoneDuplicate',
}

export function PhoneDirectory() {
  const { t, lang } = useI18n()
  const { profile, addPhone, updatePhone, removePhone } = useProfile()
  const [draft, setDraft] = useState<PhoneDraft>(EMPTY_DRAFT)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [issues, setIssues] = useState<PhoneValidationIssue[]>([])
  const [message, setMessage] = useState<string | null>(null)

  function reset() {
    setDraft(EMPTY_DRAFT)
    setEditingId(null)
    setIssues([])
  }

  function handleSubmit() {
    const result = editingId ? updatePhone(editingId, draft) : addPhone(draft)
    if (!result.ok) {
      setIssues(result.issues)
      setMessage(null)
      return
    }

    setIssues([])
    setMessage(
      t(editingId ? 'profile.numberUpdated' : 'profile.numberAdded'),
    )
    reset()
  }

  function handleEdit(id: string) {
    const phone = profile.phones.find((item) => item.id === id)
    if (!phone) return
    setEditingId(id)
    setIssues([])
    setMessage(null)
    setDraft({
      number: phone.number,
      labelEn: phone.labelEn,
      labelBn: phone.labelBn,
      note: phone.note,
    })
  }

  function handleRemove(id: string) {
    removePhone(id)
    if (editingId === id) reset()
    setMessage(t('profile.numberRemoved'))
  }

  function updateDraft<K extends keyof PhoneDraft>(key: K, value: PhoneDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <GlassCard className="p-4">
      <ProfileSection
        icon={<PhoneIcon className="h-4 w-4" />}
        title={t('profile.phoneTitle')}
        hint={t('profile.phoneHint')}
        tone="gold"
        badge={
          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[9px] font-semibold text-white/45">
            {profile.phones.length}
          </span>
        }
      >
        {profile.phones.length > 0 ? (
          <ul className="space-y-2">
            {profile.phones.map((phone) => (
              <li
                key={phone.id}
                className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11.5px] font-semibold text-white">
                        {lang === 'bn' ? phone.labelBn : phone.labelEn}
                      </span>
                      <span className="rounded-full border border-gold-400/25 bg-gold-400/10 px-1.5 py-0.5 text-[8.5px] font-medium text-gold-300">
                        {lang === 'bn' ? phone.labelEn : phone.labelBn}
                      </span>
                    </div>
                    <a
                      href={`tel:${phone.number}`}
                      className="mt-0.5 block text-[11px] font-medium text-mint-300"
                    >
                      {formatPhoneForDisplay(phone.number)}
                    </a>
                    {phone.note ? (
                      <p className="mt-0.5 text-[9.5px] leading-relaxed text-white/40">
                        {phone.note}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(phone.id)}
                      aria-label={`${t('profile.updateNumber')}: ${phone.number}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/55 transition-colors hover:text-white"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(phone.id)}
                      aria-label={`${t('profile.removeNumber')}: ${phone.number}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/20 bg-rose-400/10 text-rose-300/80 transition-colors hover:text-rose-300"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-white/10 px-3 py-3 text-center text-[10.5px] text-white/35">
            {t('profile.noPhones')}
          </p>
        )}

        <div className="mt-3 space-y-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
          <label className="block">
            <span className={fieldLabelClass}>{t('profile.phone')}</span>
            <input
              type="tel"
              inputMode="tel"
              value={draft.number}
              onChange={(event) => updateDraft('number', event.target.value)}
              placeholder={t('profile.phonePlaceholder')}
              className={`mt-1 ${inputClass}`}
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className={fieldLabelClass}>{t('profile.labelEn')}</span>
              <input
                type="text"
                value={draft.labelEn}
                maxLength={PHONE_LABEL_MAX}
                onChange={(event) => updateDraft('labelEn', event.target.value)}
                placeholder={t('profile.labelEnPlaceholder')}
                className={`mt-1 ${inputClass}`}
              />
            </label>
            <label className="block">
              <span className={fieldLabelClass}>{t('profile.labelBn')}</span>
              <input
                type="text"
                value={draft.labelBn}
                maxLength={PHONE_LABEL_MAX}
                onChange={(event) => updateDraft('labelBn', event.target.value)}
                placeholder={t('profile.labelBnPlaceholder')}
                className={`mt-1 font-bengali ${inputClass}`}
              />
            </label>
          </div>

          <label className="block">
            <span className={fieldLabelClass}>{t('profile.numberNote')}</span>
            <input
              type="text"
              value={draft.note}
              maxLength={PHONE_NOTE_MAX}
              onChange={(event) => updateDraft('note', event.target.value)}
              placeholder={t('profile.numberNotePlaceholder')}
              className={`mt-1 ${inputClass}`}
            />
          </label>

          {issues.length > 0 ? (
            <div role="alert" className="space-y-1">
              {issues.map((issue) => (
                <p
                  key={issue}
                  className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-2.5 py-1.5 text-[10px] text-rose-300"
                >
                  {t(ISSUE_KEYS[issue])}
                </p>
              ))}
            </div>
          ) : null}

          {message ? <InlineNotice tone="success">{message}</InlineNotice> : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              className={primaryButtonClass}
            >
              {editingId ? (
                <PencilIcon className="h-3.5 w-3.5" />
              ) : (
                <PlusIcon className="h-3.5 w-3.5" />
              )}
              {editingId ? t('profile.updateNumber') : t('profile.addNumber')}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={reset}
                className={secondaryButtonClass}
              >
                {t('profile.cancelEdit')}
              </button>
            ) : null}
            {editingId ? (
              <button
                type="button"
                onClick={() => handleRemove(editingId)}
                className={dangerButtonClass}
              >
                <TrashIcon className="h-3 w-3" />
                {t('profile.removeNumber')}
              </button>
            ) : null}
          </div>
        </div>
      </ProfileSection>
    </GlassCard>
  )
}
