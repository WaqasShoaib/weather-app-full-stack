'use client'

import { useEffect } from 'react'
import { motion, useSpring, useTransform, useReducedMotion } from 'motion/react'

interface Props {
  value: number
  className?: string
}

/**
 * Counts to `value` with an interruptible spring — if the value changes
 * mid-flight (e.g. switching cities or units), it retargets while keeping
 * its velocity, exactly the behaviour Emil Kowalski recommends for springs.
 */
export default function AnimatedNumber({ value, className }: Props) {
  const reduce = useReducedMotion()
  const spring = useSpring(0, { stiffness: 90, damping: 18, mass: 0.8 })
  const rounded = useTransform(spring, v => Math.round(v))

  useEffect(() => {
    spring.set(value)
  }, [value, spring])

  if (reduce) return <span className={className}>{Math.round(value)}</span>
  return <motion.span className={className}>{rounded}</motion.span>
}
