'use client'

import { useState, FormEvent } from 'react'
import { Search, Navigation, Loader2 } from 'lucide-react'

interface Props {
  onSearch: (location: string) => void
  onGps: (lat: number, lon: number) => void
  loading?: boolean
}

export default function LocationSearch({ onSearch, onGps, loading }: Props) {
  const [value, setValue] = useState('')
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsError, setGpsError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const q = value.trim()
    if (!q) return
    onSearch(q)
  }

  function handleGps() {
    setGpsError('')
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.')
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setGpsLoading(false)
        onGps(pos.coords.latitude, pos.coords.longitude)
      },
      () => {
        setGpsLoading(false)
        setGpsError('Location access denied. Please allow location access.')
      }
    )
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-3 border border-hairline bg-surface px-4 h-13 py-3.5 focus-within:border-ink transition-colors">
          <Search className="w-4 h-4 text-ink-faint shrink-0" strokeWidth={1.75} />
          <input
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="City, ZIP, landmark, or 40.71,-74.00"
            className="flex-1 outline-none text-sm bg-transparent text-ink placeholder-ink-faint font-mono-ui"
            disabled={loading}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || !value.trim()}
            className="px-6 h-13 py-3.5 bg-ink text-paper text-sm font-medium tracking-wide hover:bg-ink/90 active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all min-w-28"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
          <button
            type="button"
            onClick={handleGps}
            disabled={gpsLoading}
            className="px-4 h-13 py-3.5 border border-hairline bg-surface text-ink text-sm hover:border-ink active:translate-y-px flex items-center gap-2 shrink-0 transition-all"
            title="Use my current location"
          >
            {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" strokeWidth={1.75} />}
            <span className="hidden sm:inline label text-ink!">My Location</span>
          </button>
        </div>
      </form>
      {gpsError && <p className="mt-2 text-sm text-accent font-mono-ui">{gpsError}</p>}
    </div>
  )
}
