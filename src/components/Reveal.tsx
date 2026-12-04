import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useEffects } from '../effects/EffectsProvider'

export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const { profile } = useEffects()

  return (
    <motion.div
      initial={profile.animate ? { opacity: 0, y: 18, scale: 0.995 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: profile.transitionDuration,
        delay: profile.animate ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
