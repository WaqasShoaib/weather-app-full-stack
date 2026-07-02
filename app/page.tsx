'use client'

import { useState } from 'react'
import { AlertCircle, Loader2, ArrowLeft, ArrowUpRight } from 'lucide-react'
import { motion, AnimatePresence, MotionConfig } from 'motion/react'
import dynamic from 'next/dynamic'
import { staggerContainer, revealItem, EASE_OUT } from '@/lib/motion'
import LocationSearch from '@/components/LocationSearch'
import WeatherCard from '@/components/WeatherCard'
import ForecastGrid from '@/components/ForecastGrid'
import YouTubePanel from '@/components/YouTubePanel'
import AboutBanner from '@/components/AboutBanner'
import HomeBackground from '@/components/HomeBackground'
import { weatherTheme } from '@/lib/weatherTheme'
import type { ForecastItem } from '@/lib/openweather'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

type Units = 'metric' | 'imperial'

interface WeatherData {
  displayName?: string
  name: string
  main: { temp: number; feels_like: number; humidity: number; temp_min: number; temp_max: number; pressure: number }
  weather: { id: number; main: string; description: string; icon: string }[]
  wind: { speed: number; deg: number }
  visibility: number
  sys: { country: string; sunrise: number; sunset: number }
  dt: number
  timezone: number
  coord: { lat: number; lon: number }
  units?: string
}

interface Video {
  videoId: string
  title: string
  thumbnail: string
}

const QUICK_CITIES = ['Tokyo', 'London', 'New York', 'Paris', 'Dubai', 'Sydney']

export default function HomePage() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [forecast, setForecast] = useState<ForecastItem[][] | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [units, setUnits] = useState<Units>('metric')
  const [locationName, setLocationName] = useState('')

  async function fetchAll(params: URLSearchParams) {
    setLoading(true)
    setError('')
    try {
      const unitsParam = `&units=${units}`
      const [wRes, fRes] = await Promise.all([
        fetch(`/api/weather?${params}${unitsParam}`),
        fetch(`/api/forecast?${params}${unitsParam}`),
      ])

      const wData = await wRes.json()
      if (!wRes.ok) { setError(wData.error ?? 'Weather fetch failed'); return }

      const fData = await fRes.json()
      setWeather(wData)
      setForecast(fRes.ok ? fData.days : null)

      const name = wData.displayName ?? `${wData.name}, ${wData.sys.country}`
      setLocationName(name)

      fetch(`/api/youtube?location=${encodeURIComponent(name)}`)
        .then(r => r.json())
        .then(d => setVideos(d.videos ?? []))
        .catch(() => {})
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  function handleSearch(location: string) {
    fetchAll(new URLSearchParams({ location }))
  }

  function handleGps(lat: number, lon: number) {
    fetchAll(new URLSearchParams({ lat: String(lat), lon: String(lon) }))
  }

  function goHome() {
    setWeather(null)
    setForecast(null)
    setVideos([])
    setError('')
    setLocationName('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function setUnit(next: Units) {
    if (next === units) return
    setUnits(next)
    if (weather) {
      const p = weather.coord
        ? new URLSearchParams({ lat: String(weather.coord.lat), lon: String(weather.coord.lon) })
        : new URLSearchParams({ location: locationName })
      setLoading(true)
      setError('')
      Promise.all([
        fetch(`/api/weather?${p}&units=${next}`),
        fetch(`/api/forecast?${p}&units=${next}`),
      ]).then(async ([wRes, fRes]) => {
        const wData = await wRes.json()
        if (wRes.ok) setWeather(wData)
        const fData = await fRes.json()
        if (fRes.ok) setForecast(fData.days)
      }).finally(() => setLoading(false))
    }
  }

  const theme = weather ? weatherTheme(weather.weather[0].icon) : null
  const accentStyle = theme
    ? ({ '--accent': theme.accent, '--accent-soft': theme.accentSoft } as React.CSSProperties)
    : undefined

  return (
    <MotionConfig reducedMotion="user">
      <div style={accentStyle}>
        {!weather && <HomeBackground />}
        {/* search + unit toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-8">
          <div className="flex-1">
            <LocationSearch onSearch={handleSearch} onGps={handleGps} loading={loading} />
          </div>
          <div className="flex border border-hairline bg-surface h-13 shrink-0 self-start lg:self-auto">
            {(['metric', 'imperial'] as Units[]).map(u => (
              <button
                key={u}
                onClick={() => setUnit(u)}
                className={`px-5 text-sm font-mono-ui transition-colors ${units === u ? 'bg-ink text-paper' : 'text-ink-muted hover:text-ink'}`}
                title="Toggle °C / °F"
              >
                °{u === 'metric' ? 'C' : 'F'}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="flex items-center gap-3 border border-hairline bg-surface px-5 py-4 mb-8"
              style={{ borderColor: 'var(--accent)' }}
            >
              <AlertCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="font-mono-ui text-sm text-ink">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {weather ? (
            <motion.div
              key="weather"
              initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
            >
              <button
                onClick={goHome}
                className="group inline-flex items-center gap-2 mb-6 label hover:text-ink transition-colors"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={1.75} />
                Back to home
              </button>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="space-y-10 sm:space-y-14"
              >
                <motion.div variants={revealItem}>
                  <WeatherCard data={weather} units={units} />
                </motion.div>
                {forecast && forecast.length > 0 && (
                  <motion.div variants={revealItem}>
                    <ForecastGrid days={forecast} units={units} />
                  </motion.div>
                )}
                <motion.div variants={revealItem}>
                  <MapView lat={weather.coord?.lat ?? 0} lon={weather.coord?.lon ?? 0} locationName={locationName} />
                </motion.div>
                {videos.length > 0 && (
                  <motion.div variants={revealItem}>
                    <YouTubePanel videos={videos} locationName={locationName} />
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          ) : loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 py-24 justify-center"
            >
              <Loader2 className="w-5 h-5 animate-spin text-ink-muted" />
              <span className="label">Fetching conditions</span>
            </motion.div>
          ) : error ? null : (
            <motion.section
              key="hero"
              initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="py-12 sm:py-20"
            >
              <p className="label mb-6">Real-time weather · 5-day forecast · global</p>
              <h1 className="font-display font-bold tracking-tighter leading-[0.92] text-ink text-5xl sm:text-7xl lg:text-8xl max-w-3xl">
                What&apos;s it doing<br />outside<span style={{ color: 'var(--accent)' }}>?</span>
              </h1>
              <p className="text-ink-muted mt-6 text-base sm:text-lg max-w-md leading-relaxed">
                Search any city, ZIP code, landmark or coordinates — or jump straight in:
              </p>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="flex flex-wrap gap-2 mt-6"
              >
                {QUICK_CITIES.map(city => (
                  <motion.button
                    key={city}
                    variants={revealItem}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleSearch(city)}
                    className="group font-mono-ui text-sm pl-4 pr-3 py-2 border border-hairline bg-surface text-ink hover:border-ink hover:bg-ink hover:text-paper transition-colors inline-flex items-center gap-1.5"
                  >
                    {city}
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" strokeWidth={2} />
                  </motion.button>
                ))}
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>

        <AboutBanner />
      </div>
    </MotionConfig>
  )
}
