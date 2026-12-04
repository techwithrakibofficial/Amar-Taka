import type { ReactNode } from 'react'

export const fieldLabelClass =
  'block text-[10px] font-semibold uppercase tracking-wider text-white/40'

export const inputClass =
  'w-full rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-[12px] text-white outline-none transition-colors placeholder:text-white/25 focus:border-mint-400/45 focus:bg-white/[0.06]'

export const primaryButtonClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-mint-400/30 bg-mint-400/12 px-3.5 py-2.5 text-[11.5px] font-semibold text-mint-300 transition-colors hover:bg-mint-400/18 disabled:cursor-not-allowed disabled:opacity-45'

export const secondaryButtonClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-2.5 text-[11.5px] font-semibold text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-45'

export const dangerButtonClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[11px] font-semibold text-rose-300 transition-colors hover:bg-rose-400/16 disabled:cursor-not-allowed disabled:opacity-45'

export function ProfileSection({
  icon,
  title,
  hint,
  tone = 'mint',
  badge,
  children,
}: {
  icon: ReactNode
  title: string
  hint?: string
  tone?: 'mint' | 'violet' | 'gold' | 'rose'
  badge?: ReactNode
  children: ReactNode
}) {
  const toneClass = {
    mint: 'border-mint-400/25 bg-mint-400/10 text-mint-300',
    violet: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
    gold: 'border-gold-400/25 bg-gold-400/10 text-gold-300',
    rose: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  }[tone]

  return (
    <div>
      <div className="flex items-start gap-2.5">
        <span
          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${toneClass}`}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[13px] font-semibold text-white">{title}</h3>
            {badge}
          </div>
          {hint ? (
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/40">
              {hint}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  )
}

export function InlineNotice({
  tone,
  children,
}: {
  tone: 'success' | 'error' | 'info'
  children: ReactNode
}) {
  const classes = {
    success: 'border-mint-400/25 bg-mint-400/10 text-mint-300',
    error: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
    info: 'border-white/10 bg-white/[0.035] text-white/55',
  }[tone]

  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`mt-2 rounded-xl border px-3 py-2 text-[10.5px] leading-relaxed ${classes}`}
    >
      {children}
    </p>
  )
}

export function VerifiedBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-mint-400/30 bg-mint-400/10 px-2 py-0.5 text-[9px] font-semibold text-mint-300">
      <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" aria-hidden="true">
        <path
          d="m5 12.5 4 4 10-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </span>
  )
}
