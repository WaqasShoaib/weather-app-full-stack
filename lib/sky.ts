// Time-of-day sky system — drives the SunArc instrument.
// Palettes are intentionally muted so they sit beside the warm-paper
// editorial layout instead of fighting it.

export interface SkyState {
  phase: string
  top: string
  bottom: string
  isNight: boolean
}

/** Sky palette + phase from a local hour (0–24, may be fractional). */
export function skyFromHour(h: number): SkyState {
  if (h < 5)  return { phase: 'Night',       top: '#222a45', bottom: '#46527a', isNight: true }
  if (h < 7)  return { phase: 'Dawn',        top: '#c9a07c', bottom: '#e7cba4', isNight: false }
  if (h < 11) return { phase: 'Morning',     top: '#a6c3e6', bottom: '#dbe8f3', isNight: false }
  if (h < 16) return { phase: 'Midday',      top: '#93b8e6', bottom: '#cfe1f1', isNight: false }
  if (h < 18) return { phase: 'Golden hour', top: '#d99a5c', bottom: '#efd3ab', isNight: false }
  if (h < 20) return { phase: 'Dusk',        top: '#7c6a9c', bottom: '#c89f92', isNight: false }
  return { phase: 'Night', top: '#222a45', bottom: '#46527a', isNight: true }
}

/** Fraction of the day elapsed between sunrise and sunset (0–1, clamped). */
export function sunProgress(sunrise: number, sunset: number, now: number): number {
  if (sunset <= sunrise) return 0.5
  return Math.max(0, Math.min(1, (now - sunrise) / (sunset - sunrise)))
}

export function isNightTime(sunrise: number, sunset: number, now: number): boolean {
  return now < sunrise || now > sunset
}

/** Local hour at a place given an observation timestamp + tz offset (seconds). */
export function localHour(dt: number, timezone: number): number {
  const d = new Date((dt + timezone) * 1000)
  return d.getUTCHours() + d.getUTCMinutes() / 60
}
