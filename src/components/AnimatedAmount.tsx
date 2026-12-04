import { useEffect, useRef, useState } from 'react'
import { useEffects } from '../effects/EffectsProvider'
import { formatBDT } from '../i18n/format'
import { useI18n } from '../i18n/I18nProvider'

/**
 * Smooth BDT counter. It always lands on the exact stored value and switches
 * to an instant update when Smart Visual Effects is Lite/Off or reduced motion
 * is requested.
 */
export function AnimatedAmount({
  value,
  className = '',
}: {
  value: number
  className?: string
}) {
  const { lang } = useI18n()
  const { profile } = useEffects()
  const [display, setDisplay] = useState(value)
  const displayRef = useRef(value)

  useEffect(() => {
    const from = displayRef.current
    const target = Number.isFinite(value) ? value : 0

    if (!profile.animate || from === target) {
      displayRef.current = target
      setDisplay(target)
      return
    }

    let frame = 0
    const start = performance.now()
    const duration = 650

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = from + (target - from) * eased
      displayRef.current = next
      setDisplay(next)

      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        displayRef.current = target
        setDisplay(target)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [profile.animate, value])

  return (
    <span className={className} aria-live="polite">
      {formatBDT(display, lang)}
    </span>
  )
}
