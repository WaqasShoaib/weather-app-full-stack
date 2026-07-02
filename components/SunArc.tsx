'use client'

import { useEffect } from 'react'
import { motion, useMotionValue, useTransform, animate, useReducedMotion } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'
import type { SkyState } from '@/lib/sky'

// Quadratic Bézier describing the sun's path across the sky.
const P0 = [24, 116] as const   // sunrise (left horizon)
const P1 = [200, 8] as const    // zenith (control point)
const P2 = [376, 116] as const  // sunset (right horizon)
const bez = (t: number, i: 0 | 1) => {
  const u = 1 - t
  return u * u * P0[i] + 2 * u * t * P1[i] + t * t * P2[i]
}

interface Props {
  progress: number       // 0 at sunrise → 1 at sunset
  isNight: boolean
  sky: SkyState
  sunriseLabel?: string
  sunsetLabel?: string
  caption?: string
  className?: string
}

/**
 * Editorial sun-path instrument: a precise arc from sunrise to sunset
 * with the sun (or moon) positioned at "now". The accent trail and sun
 * glide in on mount — interruptible spring-free tween, ease-out.
 */
export default function SunArc({ progress, isNight, sky, sunriseLabel, sunsetLabel, caption, className }: Props) {
  const reduce = useReducedMotion()
  const t = useMotionValue(reduce ? progress : 0)
  const cx = useTransform(t, v => bez(v, 0))
  const cy = useTransform(t, v => bez(v, 1))

  useEffect(() => {
    if (reduce) { t.set(progress); return }
    const controls = animate(t, progress, { duration: 1.3, ease: EASE_OUT })
    return () => controls.stop()
  }, [progress, reduce, t])

  const ink = isNight ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,28,0.22)'
  const overText = isNight ? 'rgba(255,255,255,0.78)' : 'rgba(15,23,28,0.62)'
  const arcPath = `M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`
  // the sun is never gray — keep it warm regardless of the condition accent
  const SUN = '#F5A623'

  return (
    <div className={`relative overflow-hidden ${className ?? ''}`}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${sky.top}, ${sky.bottom})` }} />
      <svg viewBox="0 0 400 132" className="relative w-full block">
        {/* stars */}
        {isNight && Array.from({ length: 22 }).map((_, i) => (
          <circle
            key={i}
            cx={(i * 67 + 11) % 392}
            cy={(i * 37 + 6) % 92}
            r={i % 4 === 0 ? 1.5 : 0.9}
            fill="rgba(255,255,255,0.6)"
          />
        ))}

        {/* horizon */}
        <line x1="8" y1="116" x2="392" y2="116" stroke={ink} strokeWidth="1" />

        {/* full sun path (dashed, faint) */}
        <path d={arcPath} fill="none" stroke={ink} strokeWidth="1.25" strokeDasharray="2 5" />

        {/* daylight elapsed (accent), animated draw */}
        {!isNight && (
          <motion.path
            d={arcPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ pathLength: t }}
          />
        )}

        {/* sun (day) or moon (night) */}
        {isNight ? (
          <g>
            <circle cx="334" cy="30" r="14" fill="rgba(255,255,255,0.92)" />
            <circle cx="340" cy="26" r="12" fill={sky.top} />
          </g>
        ) : (
          <>
            <motion.circle cx={cx} cy={cy} r="18" fill={SUN} style={{ opacity: 0.22 }} />
            <motion.circle cx={cx} cy={cy} r="8" fill={SUN} stroke="#fff" strokeWidth="1.5" />
          </>
        )}
      </svg>

      {/* labels */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-2">
        <span className="font-mono-ui text-[0.6rem]" style={{ color: overText }}>
          {sunriseLabel ? `↑ ${sunriseLabel}` : ''}
        </span>
        {caption && (
          <span className="font-mono-ui text-[0.6rem] uppercase tracking-[0.14em]" style={{ color: overText }}>
            {caption}
          </span>
        )}
        <span className="font-mono-ui text-[0.6rem]" style={{ color: overText }}>
          {sunsetLabel ? `↓ ${sunsetLabel}` : ''}
        </span>
      </div>
    </div>
  )
}
