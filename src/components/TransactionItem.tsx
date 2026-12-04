import { categoryName } from '../domain/categories'
import type { Category, Transaction } from '../domain/types'
import { formatBDT, formatDate } from '../i18n/format'
import { useI18n } from '../i18n/I18nProvider'
import { PencilIcon, RepeatIcon, TrashIcon } from './Icons'

export function TransactionItem({
  transaction,
  category,
  onEdit,
  onDelete,
  compact = false,
}: {
  transaction: Transaction
  category: Category
  onEdit?: (transaction: Transaction) => void
  onDelete?: (transaction: Transaction) => void
  compact?: boolean
}) {
  const { t, lang } = useI18n()
  const name = categoryName(category, lang)
  const title = transaction.note.trim() || name
  const recurring =
    transaction.recurrence !== 'none' || Boolean(transaction.recurringRuleId)

  return (
    <div
      className={`flex items-center gap-3 ${
        compact ? 'px-4 py-2.5' : 'px-4 py-3'
      }`}
    >
      <span
        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]"
        aria-hidden="true"
      >
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{
            backgroundColor: category.color,
            boxShadow: `0 0 10px ${category.color}88`,
          }}
        />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[12.5px] font-semibold text-white">
          {title}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] text-white/40">
          <span className="truncate">{name}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{formatDate(transaction.date, lang)}</span>
          {recurring ? (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-violet-400/20 bg-violet-400/10 px-1.5 py-0.5 text-[8.5px] font-semibold text-violet-300">
              <RepeatIcon className="h-2.5 w-2.5" />
              {t('ledger.recurringBadge')}
            </span>
          ) : null}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <p
          className={`amount-digits text-[12.5px] font-bold ${
            transaction.type === 'income' ? 'text-mint-300' : 'text-rose-400'
          }`}
        >
          {transaction.type === 'income' ? '+' : '−'}
          {formatBDT(transaction.amount, lang)}
        </p>

        {onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            aria-label={`${t('common.edit')} ${title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/35 transition-colors hover:bg-white/[0.07] hover:text-white/75"
          >
            <PencilIcon className="h-3.5 w-3.5" />
          </button>
        ) : null}

        {onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(transaction)}
            aria-label={`${t('common.delete')} ${title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/35 transition-colors hover:bg-rose-400/10 hover:text-rose-400"
          >
            <TrashIcon className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
