'use client'

import { useEffect, useState } from 'react'

/** Live local time for a location, from its tz offset (seconds from UTC). */
export default function LocalClock({ timezone, className }: { timezone: number; className?: string }) {
  const [time, setTime] = useState('')

  useEffect(() => {
    const tick = () => {
      const utcMs = Date.now() + new Date().getTimezoneOffset() * 60000
      const loc = new Date(utcMs + timezone * 1000)
      const hh = String(loc.getHours()).padStart(2, '0')
      const mm = String(loc.getMinutes()).padStart(2, '0')
      setTime(`${hh}:${mm}`)
    }
    tick()
    const id = setInterval(tick, 20000)
    return () => clearInterval(id)
  }, [timezone])

  // empty on the server / first paint avoids a hydration mismatch
  return <span className={className}>{time || '–'}</span>
}
