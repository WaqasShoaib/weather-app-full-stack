'use client'

import WeatherIcon from './WeatherIcon'
import AnimatedNumber from './AnimatedNumber'
import SunArc from './SunArc'
import LocalClock from './LocalClock'
import { weatherTheme } from '@/lib/weatherTheme'
import { skyFromHour, sunProgress, isNightTime, localHour } from '@/lib/sky'

interface WeatherData {
  displayName?: string
  name: string
  main: {
    temp: number
    feels_like: number
    humidity: number
    temp_min: number
    temp_max: number
    pressure: number
  }
  weather: { id: number; main: string; description: string; icon: string }[]
  wind: { speed: number; deg: number }
  clouds?: { all: number }
  visibility: number
  sys: { country: string; sunrise: number; sunset: number }
  dt: number
  timezone: number
  coord?: { lat: number; lon: number }
  units?: string
}

interface Props {
  data: WeatherData
  units?: 'metric' | 'imperial'
}

function formatTime(unix: number, tz: number) {
  const d = new Date((unix + tz) * 1000)
  return d.toISOString().slice(11, 16)
}

function windDir(deg: number) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(deg / 45) % 8]
}

function packingTips(temp: number, description: string, unit: 'metric' | 'imperial') {
  const tips: string[] = []
  const tempC = unit === 'imperial' ? (temp - 32) * 5 / 9 : temp
  const desc = description.toLowerCase()
  if (desc.includes('rain') || desc.includes('drizzle')) tips.push('Umbrella')
  if (desc.includes('snow')) tips.push('Snow gear')
  if (desc.includes('storm')) tips.push('Stay indoors')
  if (tempC < 5) tips.push('Heavy coat')
  else if (tempC < 15) tips.push('Jacket')
  else if (tempC > 30) tips.push('Stay hydrated')
  if (desc.includes('clear') && tempC > 20) tips.push('Sunscreen')
  return tips
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-surface p-5 hover:bg-paper transition-colors duration-200">
      <p className="label">{label}</p>
      <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink mt-2 tabular-nums">{value}</p>
      {sub && <p className="font-mono-ui text-xs text-ink-muted mt-0.5">{sub}</p>}
    </div>
  )
}

export default function WeatherCard({ data, units = 'metric' }: Props) {
  const unit = units === 'imperial' ? '°F' : '°C'
  const windUnit = units === 'imperial' ? 'mph' : 'm/s'
  const theme = weatherTheme(data.weather[0].icon)
  const tips = packingTips(data.main.temp, data.weather[0].description, units)
  const name = data.displayName ?? `${data.name}, ${data.sys.country}`
  const coords = data.coord ? `${data.coord.lat.toFixed(2)}, ${data.coord.lon.toFixed(2)}` : ''
  const dateStr = new Date(data.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

  // sun-path instrument, driven by the location's real sunrise/sunset + local hour
  const sky = skyFromHour(localHour(data.dt, data.timezone))
  const night = isNightTime(data.sys.sunrise, data.sys.sunset, data.dt)
  const progress = sunProgress(data.sys.sunrise, data.sys.sunset, data.dt)

  return (
    <section data-testid="weather-card" className="frame bg-surface">
      {/* header */}
      <div className="flex items-start justify-between gap-4 p-6 sm:p-8 border-b border-hairline">
        <div className="min-w-0">
          <p className="label mb-2">Now · {dateStr}</p>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-ink truncate">{name}</h2>
          <p className="font-mono-ui text-xs text-ink-faint mt-1.5">
            {coords && <>{coords} · </>}<LocalClock timezone={data.timezone} /> local
          </p>
        </div>
        <div className="flex flex-col items-end shrink-0">
          <WeatherIcon code={data.weather[0].icon} className="w-10 h-10 sm:w-12 sm:h-12" style={{ color: 'var(--accent)' }} strokeWidth={1.5} />
          <p className="label mt-2 text-right">{theme.label}</p>
        </div>
      </div>

      {/* hero temperature */}
      <div className="flex items-end gap-5 sm:gap-8 px-6 sm:px-8 py-6 sm:py-8 border-b border-hairline">
        <div className="font-display font-bold leading-[0.82] tracking-tighter text-ink text-[5.5rem] sm:text-[9rem] tabular-nums">
          <AnimatedNumber value={Math.round(data.main.temp)} /><span style={{ color: 'var(--accent)' }}>°</span>
        </div>
        <div className="pb-2 sm:pb-4 min-w-0">
          <p className="font-display text-lg sm:text-2xl font-medium capitalize text-ink leading-tight">{data.weather[0].description}</p>
          <p className="label mt-2">Feels like {Math.round(data.main.feels_like)}{unit}</p>
          <p className="font-mono-ui text-xs text-ink-muted mt-2">
            H {Math.round(data.main.temp_max)}°  /  L {Math.round(data.main.temp_min)}°
          </p>
        </div>
      </div>

      {/* sun-path instrument */}
      <div className="border-b border-hairline">
        <SunArc
          progress={progress}
          isNight={night}
          sky={sky}
          sunriseLabel={formatTime(data.sys.sunrise, data.timezone)}
          sunsetLabel={formatTime(data.sys.sunset, data.timezone)}
          caption={night ? sky.phase : 'Daylight'}
        />
      </div>

      {/* metric bento — gap-px over hairline bg renders crisp 1px separators */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-hairline">
        <Metric label="Humidity" value={`${data.main.humidity}%`} />
        <Metric label="Wind" value={`${data.wind.speed}`} sub={`${windUnit} · ${windDir(data.wind.deg)}`} />
        <Metric label="Visibility" value={`${(data.visibility / 1000).toFixed(1)}`} sub="km" />
        <Metric label="Pressure" value={`${data.main.pressure}`} sub="hPa" />
        <Metric label="Cloud Cover" value={`${data.clouds?.all ?? 0}%`} />
        <Metric label="Wind Dir" value={windDir(data.wind.deg)} sub={`${data.wind.deg}°`} />
      </div>

      {/* packing tips */}
      {tips.length > 0 && (
        <div className="flex items-center flex-wrap gap-x-6 gap-y-2 px-6 sm:px-8 py-4 border-t border-hairline">
          <p className="label">What to bring</p>
          <div className="flex flex-wrap gap-2">
            {tips.map(t => (
              <span key={t} className="font-mono-ui text-xs px-2.5 py-1 border border-hairline text-ink" style={{ background: 'var(--accent-soft)' }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
