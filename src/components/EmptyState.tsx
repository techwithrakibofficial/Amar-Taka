import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <div className="relative mb-4">
        <span className="absolute inset-0 -z-10 rounded-full bg-mint-400/20 blur-2xl" />
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-mint-300">
          {icon}
        </span>
      </div>
      <h3 className="text-[15px] font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-xs text-[12px] leading-relaxed text-white/45">
        {body}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
