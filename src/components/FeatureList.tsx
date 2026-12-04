import { useI18n } from '../i18n/I18nProvider'
import type { TranslationKey } from '../i18n/translations'
import { CheckIcon } from './Icons'

export function FeatureList({ items }: { items: TranslationKey[] }) {
  const { t } = useI18n()

  return (
    <ul className="divide-y divide-white/[0.06]">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2.5 px-4 py-2.5">
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-mint-400/20 bg-mint-400/[0.08] text-mint-300">
            <CheckIcon className="h-3 w-3" />
          </span>
          <span className="text-[11.5px] text-white/65">{t(item)}</span>
        </li>
      ))}
    </ul>
  )
}
