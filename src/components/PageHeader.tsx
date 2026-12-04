import type { ReactNode } from 'react'

export function PageHeader({
  title,
  subtitle,
  badge,
  icon,
}: {
  title: string
  subtitle: string
  badge?: string
  icon?: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      {icon ? (
        <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-mint-300">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
          {badge ? (
            <span className="rounded-full border border-violet-400/25 bg-violet-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-violet-300">
              {badge}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[12px] leading-relaxed text-white/45">{subtitle}</p>
      </div>
    </div>
  )
}
