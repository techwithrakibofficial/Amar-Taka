import { useMemo, useState, type FormEvent } from 'react'
import {
  CATEGORY_COLORS,
  categoriesForType,
} from '../domain/categories'
import { todayIso } from '../domain/finance'
import { parseAmountInput } from '../domain/money'
import type {
  Category,
  CategoryType,
  RecurrenceFrequency,
  Transaction,
  TransactionType,
} from '../domain/types'
import { isIsoDate } from '../domain/validation'
import { useLedger } from '../data/LedgerProvider'
import { useI18n } from '../i18n/I18nProvider'
import { GlassCard } from './GlassCard'
import { PlusIcon, XIcon } from './Icons'

const FIELD_CLASS =
  'w-full rounded-xl border border-white/10 bg-night-900/55 px-3 py-2.5 text-[12px] text-white outline-none transition focus:border-mint-400/55 focus:bg-night-900/80'

const RECURRENCE_OPTIONS: Array<{
  value: RecurrenceFrequency
  label:
    | 'ledger.recurrenceNone'
    | 'ledger.recurrenceDaily'
    | 'ledger.recurrenceWeekly'
    | 'ledger.recurrenceMonthly'
    | 'ledger.recurrenceYearly'
}> = [
  { value: 'none', label: 'ledger.recurrenceNone' },
  { value: 'daily', label: 'ledger.recurrenceDaily' },
  { value: 'weekly', label: 'ledger.recurrenceWeekly' },
  { value: 'monthly', label: 'ledger.recurrenceMonthly' },
  { value: 'yearly', label: 'ledger.recurrenceYearly' },
]

export function TransactionForm({
  transaction,
  initialType,
  onClose,
}: {
  transaction?: Transaction
  initialType: TransactionType
  onClose: () => void
}) {
  const { t, lang } = useI18n()
  const {
    categories,
    addTransaction,
    updateTransaction,
    addCategory,
  } = useLedger()

  const editing = Boolean(transaction)
  const firstCategory = categoriesForType(
    categories,
    transaction?.type ?? initialType,
  )[0]

  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? initialType,
  )
  const [amount, setAmount] = useState(
    transaction ? transaction.amount.toFixed(2) : '',
  )
  const [categoryId, setCategoryId] = useState(
    transaction?.categoryId ?? firstCategory?.id ?? '',
  )
  const [date, setDate] = useState(transaction?.date ?? todayIso())
  const [note, setNote] = useState(transaction?.note ?? '')
  const [recurrence, setRecurrence] = useState<RecurrenceFrequency>(
    transaction?.recurrence ?? 'none',
  )
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [showCategories, setShowCategories] = useState(false)
  const [categoryNameEn, setCategoryNameEn] = useState('')
  const [categoryNameBn, setCategoryNameBn] = useState('')
  const [categoryType, setCategoryType] = useState<CategoryType>(type)
  const [categoryColor, setCategoryColor] = useState(
    CATEGORY_COLORS[categories.filter((category) => category.custom).length % CATEGORY_COLORS.length],
  )

  const availableCategories = useMemo(
    () => categoriesForType(categories, type),
    [categories, type],
  )

  function changeType(next: TransactionType) {
    setType(next)
    const available = categoriesForType(categories, next)
    if (!available.some((category) => category.id === categoryId)) {
      setCategoryId(available[0]?.id ?? '')
    }
  }

  function createCategory() {
    if (!categoryNameEn.trim() || !categoryNameBn.trim()) {
      setError(t('ledger.categoryNameRequired'))
      return
    }

    const category: Category = addCategory({
      nameEn: categoryNameEn,
      nameBn: categoryNameBn,
      type: categoryType,
      color: categoryColor,
    })

    setCategoryId(category.id)
    if (categoryType !== type && categoryType !== 'both') {
      setType(categoryType)
    }
    setNotice(
      t('ledger.categoryCreated', {
        name: lang === 'bn' ? category.nameBn : category.nameEn,
      }),
    )
    setError(null)
    setCategoryNameEn('')
    setCategoryNameBn('')
    setShowCategories(false)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const parsedAmount = parseAmountInput(amount)

    if (parsedAmount === null) {
      setError(t('ledger.amountInvalid'))
      return
    }
    if (!categoryId) {
      setError(t('ledger.categoryRequired'))
      return
    }
    if (!isIsoDate(date)) {
      setError(t('ledger.dateInvalid'))
      return
    }

    const input = {
      type,
      amount: parsedAmount,
      categoryId,
      date,
      note: note.trim(),
      recurrence,
    }

    if (transaction) {
      updateTransaction(transaction.id, input)
    } else {
      addTransaction(input)
    }
    onClose()
  }

  const title = editing
    ? t('ledger.editTransaction')
    : type === 'income'
      ? t('ledger.newIncome')
      : t('ledger.newExpense')

  return (
    <GlassCard className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-semibold text-white">{title}</h3>
          <p className="mt-0.5 text-[10px] text-white/40">
            {t('ledger.formHint')}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[11px] text-rose-400"
        >
          {error}
        </p>
      ) : null}

      {notice ? (
        <p className="mt-3 rounded-xl border border-mint-400/25 bg-mint-400/10 px-3 py-2 text-[11px] text-mint-300">
          {notice}
        </p>
      ) : null}

      <form onSubmit={submit} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => changeType('income')}
            aria-pressed={type === 'income'}
            className={`rounded-xl border px-3 py-2.5 text-[12px] font-semibold transition-all active:scale-[0.98] ${
              type === 'income'
                ? 'border-mint-400/45 bg-mint-400/12 text-mint-300'
                : 'border-white/10 bg-white/[0.035] text-white/50'
            }`}
          >
            {t('home.income')}
          </button>
          <button
            type="button"
            onClick={() => changeType('expense')}
            aria-pressed={type === 'expense'}
            className={`rounded-xl border px-3 py-2.5 text-[12px] font-semibold transition-all active:scale-[0.98] ${
              type === 'expense'
                ? 'border-rose-400/45 bg-rose-400/12 text-rose-400'
                : 'border-white/10 bg-white/[0.035] text-white/50'
            }`}
          >
            {t('home.expense')}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium text-white/45">
              {t('ledger.amount')}
            </span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal"
              placeholder={t('ledger.amountPlaceholder')}
              className={`${FIELD_CLASS} amount-digits text-[15px] font-bold`}
              autoComplete="off"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[10px] font-medium text-white/45">
              {t('ledger.date')}
            </span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={FIELD_CLASS}
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-[10px] font-medium text-white/45">
            {t('ledger.category')}
          </span>
          <div className="flex items-center gap-2">
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className={FIELD_CLASS}
            >
              {availableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {lang === 'bn' ? category.nameBn : category.nameEn}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowCategories((current) => !current)}
              aria-label={t('ledger.addCategory')}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-mint-300 transition-colors hover:bg-mint-400/10"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>
        </label>

        {showCategories ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <p className="text-[10.5px] font-semibold text-white/65">
              {t('ledger.addCategory')}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <input
                value={categoryNameEn}
                onChange={(event) => setCategoryNameEn(event.target.value)}
                placeholder={t('ledger.categoryNameEn')}
                className={FIELD_CLASS}
                maxLength={80}
              />
              <input
                value={categoryNameBn}
                onChange={(event) => setCategoryNameBn(event.target.value)}
                placeholder={t('ledger.categoryNameBn')}
                className={`${FIELD_CLASS} font-bengali`}
                maxLength={80}
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <select
                value={categoryType}
                onChange={(event) =>
                  setCategoryType(event.target.value as CategoryType)
                }
                className={FIELD_CLASS}
                aria-label={t('ledger.categoryType')}
              >
                <option value="income">{t('ledger.categoryTypeIncome')}</option>
                <option value="expense">{t('ledger.categoryTypeExpense')}</option>
                <option value="both">{t('ledger.categoryTypeBoth')}</option>
              </select>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="radiogroup"
                aria-label={t('ledger.categoryColor')}
              >
                {CATEGORY_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    role="radio"
                    aria-checked={color === categoryColor}
                    aria-label={color}
                    onClick={() => setCategoryColor(color)}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      color === categoryColor
                        ? 'scale-110 border-white'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={createCategory}
                className="rounded-xl bg-mint-400/15 px-3 py-2 text-[11px] font-semibold text-mint-300 transition-colors hover:bg-mint-400/25"
              >
                {t('ledger.createCategory')}
              </button>
              <button
                type="button"
                onClick={() => setShowCategories(false)}
                className="rounded-xl px-3 py-2 text-[11px] font-semibold text-white/45 transition-colors hover:text-white/70"
              >
                {t('ledger.cancelCategory')}
              </button>
            </div>
          </div>
        ) : null}

        <label className="block">
          <span className="mb-1 block text-[10px] font-medium text-white/45">
            {t('ledger.note')}
          </span>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t('ledger.notePlaceholder')}
            className={FIELD_CLASS}
            maxLength={500}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[10px] font-medium text-white/45">
            {t('ledger.recurrence')}
          </span>
          <select
            value={recurrence}
            onChange={(event) =>
              setRecurrence(event.target.value as RecurrenceFrequency)
            }
            className={FIELD_CLASS}
          >
            {RECURRENCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </label>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-gradient-to-r from-mint-500 to-mint-300 px-4 py-2.5 text-[12px] font-bold text-night-950 transition-transform active:scale-[0.98]"
          >
            {t('common.save')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-[12px] font-semibold text-white/55 transition-colors hover:text-white"
          >
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </GlassCard>
  )
}
