import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { isSupabaseConfigured } from '../config/env'
import { useLedger } from '../data/LedgerProvider'
import {
  exportBackupCsv,
  exportBackupJson,
  parseBackupFile,
} from '../data/backup'
import { LedgerValidationError } from '../domain/validation'
import { useI18n } from '../i18n/I18nProvider'
import type { Language, TranslationKey } from '../i18n/translations'
import { formatNumber } from '../i18n/format'
import { AppFooter } from '../components/AppFooter'
import { EffectsControl } from '../components/EffectsControl'
import { GlassCard } from '../components/GlassCard'
import { SecuritySettingsCard } from '../components/SecuritySettingsCard'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import {
  CheckIcon,
  DownloadIcon,
  GlobeIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  UploadIcon,
} from '../components/Icons'

interface Feedback {
  tone: 'success' | 'error'
  key: TranslationKey
  vars?: Record<string, string | number>
}

const IMPORT_ERROR_KEYS: Record<LedgerValidationError['code'], TranslationKey> = {
  'invalid-json': 'settings.importInvalidJson',
  'invalid-csv': 'settings.importInvalidCsv',
  'invalid-schema': 'settings.importInvalidSchema',
  'unsupported-version': 'settings.importUnsupportedVersion',
}

function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text()

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

function downloadFile(name: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url =
    typeof URL.createObjectURL === 'function'
      ? URL.createObjectURL(blob)
      : `data:${mime};charset=utf-8,${encodeURIComponent(content)}`
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  if (typeof URL.revokeObjectURL === 'function') {
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}

export function SettingsScreen() {
  const { t, lang, setLang, languages } = useI18n()
  const { state, importBackup } = useLedger()
  const languageIds = Object.keys(languages) as Language[]

  const fileInput = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [importing, setImporting] = useState(false)

  const recordCount =
    state.transactions.length +
    state.customCategories.length +
    state.recurringRules.length

  function handleExport(kind: 'json' | 'csv') {
    const content =
      kind === 'json' ? exportBackupJson(state) : exportBackupCsv(state)
    const extension = kind === 'json' ? 'json' : 'csv'
    const mime =
      kind === 'json' ? 'application/json' : 'text/csv;charset=utf-8'
    const date = new Date().toISOString().slice(0, 10)

    downloadFile(`amar-taka-backup-${date}.${extension}`, content, mime)
    setFeedback({
      tone: 'success',
      key:
        kind === 'json'
          ? 'settings.exportJsonSuccess'
          : 'settings.exportCsvSuccess',
      vars: { count: formatNumber(recordCount, lang) },
    })
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setImporting(true)
    setFeedback(null)

    try {
      const payload = parseBackupFile(await readFileText(file), file.name)
      const summary = importBackup(payload)
      const added =
        summary.addedTransactions +
        summary.addedCategories +
        summary.addedRules
      const duplicates =
        summary.duplicateTransactions +
        summary.duplicateCategories +
        summary.duplicateRules

      setFeedback({
        tone: 'success',
        key: 'settings.importSuccess',
        vars: {
          added: formatNumber(added, lang),
          duplicates: formatNumber(duplicates, lang),
        },
      })
    } catch (error) {
      const key =
        error instanceof LedgerValidationError
          ? IMPORT_ERROR_KEYS[error.code]
          : 'settings.importReadError'
      setFeedback({ tone: 'error', key })
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeader
          title={t('settings.title')}
          subtitle={t('settings.subtitle')}
          icon={<SettingsIcon className="h-5 w-5" />}
        />
      </Reveal>

      <Reveal delay={0.05}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<GlobeIcon className="h-4 w-4" />}
            title={t('settings.language')}
            hint={t('settings.languageHint')}
            tone="mint"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            {languageIds.map((id) => {
              const selected = lang === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLang(id)}
                  aria-pressed={selected}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-all active:scale-[0.98] ${
                    selected
                      ? 'border-mint-400/45 bg-mint-400/10 text-white'
                      : 'border-white/10 bg-white/[0.035] text-white/60 hover:border-white/20'
                  }`}
                >
                  <span className={id === 'bn' ? 'font-bengali text-[14px] font-semibold' : 'text-[14px] font-semibold'}>
                    {languages[id]}
                  </span>
                  {selected ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-mint-400/20 text-mint-300">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.1}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<SparklesIcon className="h-4 w-4" />}
            title={t('settings.effects')}
            hint={t('settings.effectsHint')}
            tone="violet"
          />
          <div className="mt-3">
            <EffectsControl />

      <SecuritySettingsCard />
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.15}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<DownloadIcon className="h-4 w-4" />}
            title={t('settings.backup')}
            hint={t('settings.backupHint')}
            tone="violet"
          />

          {feedback ? (
            <p
              role={feedback.tone === 'error' ? 'alert' : 'status'}
              className={`mt-3 rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
                feedback.tone === 'error'
                  ? 'border-rose-400/25 bg-rose-400/10 text-rose-300'
                  : 'border-mint-400/25 bg-mint-400/10 text-mint-300'
              }`}
            >
              {t(feedback.key, feedback.vars)}
            </p>
          ) : null}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleExport('json')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-mint-400/25 bg-mint-400/10 px-3 py-2.5 text-[11.5px] font-semibold text-mint-300 transition-colors hover:bg-mint-400/15"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              {t('settings.exportJson')}
            </button>
            <button
              type="button"
              onClick={() => handleExport('csv')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-400/25 bg-violet-400/10 px-3 py-2.5 text-[11.5px] font-semibold text-violet-300 transition-colors hover:bg-violet-400/15"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              {t('settings.exportCsv')}
            </button>
          </div>

          <div className="mt-2">
            <input
              ref={fileInput}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              onChange={handleImport}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={importing}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-[11.5px] font-semibold text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
            >
              <UploadIcon className="h-3.5 w-3.5" />
              {importing ? t('settings.importing') : t('settings.importBackup')}
            </button>
            <p className="mt-1.5 text-center text-[9.5px] text-white/35">
              {t('settings.importHint')}
            </p>
          </div>

          <p className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[10px] leading-relaxed text-white/45">
            {t('settings.dataSummary', {
              transactions: formatNumber(state.transactions.length, lang),
              categories: formatNumber(state.customCategories.length, lang),
              rules: formatNumber(state.recurringRules.length, lang),
            })}
          </p>

          <p className="mt-2 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-white/30">
            <ShieldIcon className="mt-0.5 h-3 w-3 shrink-0 text-mint-300/60" />
            {t('settings.backupPrivacy')}
          </p>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.2}>
        <GlassCard className="p-4">
          <SectionHeading
            icon={<ShieldIcon className="h-4 w-4" />}
            title={t('settings.privacyTitle')}
            hint={t('settings.privacyBody')}
            tone="mint"
          />
        </GlassCard>
      </Reveal>

      <Reveal delay={0.25}>
        <GlassCard className="p-4">
          <h3 className="text-[13px] font-semibold text-white">{t('settings.about')}</h3>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
            {t('settings.aboutBody')}
          </p>
          <dl className="mt-3 space-y-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-[10.5px]">
            <InfoRow label={t('settings.package')} value="com.techsomadhan.amartaka" />
            <InfoRow label={t('settings.developer')} value={t('app.developer')} />
            <InfoRow label={t('settings.version')} value="1.0.0" />
            <InfoRow
              label={t('settings.cloud')}
              value={
                isSupabaseConfigured
                  ? t('settings.cloudReady')
                  : t('settings.cloudOff')
              }
            />
          </dl>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-white/40">{t('settings.module')}</span>
              <span className="font-semibold text-mint-300">
                {t('settings.moduleValue')}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-mint-500 via-mint-300 to-violet-400"
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <AppFooter />
    </div>
  )
}

function SectionHeading({
  icon,
  title,
  hint,
  tone,
}: {
  icon: ReactNode
  title: string
  hint: string
  tone: 'mint' | 'violet'
}) {
  const toneClass =
    tone === 'mint'
      ? 'border-mint-400/25 bg-mint-400/10 text-mint-300'
      : 'border-violet-400/25 bg-violet-400/10 text-violet-300'

  return (
    <div className="flex items-start gap-2.5">
      <span
        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${toneClass}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="text-[13px] font-semibold text-white">{title}</h3>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/40">{hint}</p>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-white/40">{label}</dt>
      <dd className="truncate font-medium text-white/75">{value}</dd>
    </div>
  )
}
