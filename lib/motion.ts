import type { Variants, Transition } from 'motion/react'

// Emil Kowalski's principles:
// · ease-out for enters (built-in CSS easings are too weak → custom cubic-bezier)
// · springs maintain velocity when interrupted
// · animate transform + opacity (+ blur to mask the gap between states)
// · never scale from 0 — start at 0.92+

export const EASE_OUT: [number, number, number, number] = [0.25, 1, 0.5, 1]      // quart-out
export const EASE_OUT_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1] // expo-ish

/** Interruptible spring for numbers / gestures. */
export const SPRING: Transition = { type: 'spring', stiffness: 90, damping: 18, mass: 0.8 }
export const SPRING_SNAPPY: Transition = { type: 'spring', stiffness: 280, damping: 28 }

/** Container that staggers its children in. */
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
}

/** A single revealed item — rises + un-blurs (blur masks the state gap). */
export const revealItem: Variants = {
  hidden: { opacity: 0, y: 16, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.45, ease: EASE_OUT },
  },
}

/** Hero ⇄ weather crossfade (used inside AnimatePresence, mode="wait"). */
export const swap: Variants = {
  hidden: { opacity: 0, y: 10, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.4, ease: EASE_OUT } },
  exit: { opacity: 0, y: -10, filter: 'blur(6px)', transition: { duration: 0.25, ease: EASE_OUT } },
}
