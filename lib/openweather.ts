const BASE = 'https://api.openweathermap.org'

function key() {
  const k = process.env.OPENWEATHER_API_KEY
  if (!k) throw new Error('OPENWEATHER_API_KEY is not set')
  return k
}

export interface GeoResult {
  name: string
  local_names?: Record<string, string>
  lat: number
  lon: number
  country: string
  state?: string
}

export interface CurrentWeather {
  name: string
  coord: { lat: number; lon: number }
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
  visibility: number
  sys: { country: string; sunrise: number; sunset: number }
  dt: number
  timezone: number
}

export interface ForecastItem {
  dt: number
  main: {
    temp: number
    feels_like: number
    humidity: number
    temp_min: number
    temp_max: number
  }
  weather: { id: number; main: string; description: string; icon: string }[]
  wind: { speed: number }
  dt_txt: string
}

export interface ForecastResponse {
  city: { name: string; country: string; coord: { lat: number; lon: number } }
  list: ForecastItem[]
}

export function iconUrl(icon: string) {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`
}

export async function geocode(query: string): Promise<GeoResult[]> {
  const url = `${BASE}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${key()}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Geocode failed: ${res.status}`)
  return res.json()
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoResult[]> {
  const url = `${BASE}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${key()}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Reverse geocode failed: ${res.status}`)
  return res.json()
}

export async function getCurrentWeather(lat: number, lon: number, units = 'metric'): Promise<CurrentWeather> {
  const url = `${BASE}/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${key()}`
  const res = await fetch(url)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? `Weather API failed: ${res.status}`)
  }
  return res.json()
}

export async function getForecast(lat: number, lon: number, units = 'metric'): Promise<ForecastResponse> {
  const url = `${BASE}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&cnt=40&appid=${key()}`
  const res = await fetch(url)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? `Forecast API failed: ${res.status}`)
  }
  return res.json()
}

export interface ResolvedLocation {
  lat: number
  lon: number
  displayName: string
}

interface NominatimResult {
  lat: string
  lon: string
  display_name: string
  address?: Record<string, string>
}

/**
 * OpenStreetMap / Nominatim geocoder — handles points-of-interest and
 * landmarks ("Eiffel Tower", "Times Square") that OWM's city geocoder
 * cannot. Free, no API key. Returns null on miss.
 */
export async function nominatimSearch(query: string): Promise<ResolvedLocation | null> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&accept-language=en&limit=1`

  // Fail fast: if OSM throttles/blocks the IP the socket can hang for 30s+.
  // Abort after 4s so resolveLocation falls back to the OWM geocoder quickly.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4000)
  const res = await fetch(url, {
    headers: { 'User-Agent': 'weather-app-assessment/1.0 (PM Accelerator intern project)' },
    signal: controller.signal,
  }).finally(() => clearTimeout(timer))

  if (!res.ok) return null
  const data = (await res.json()) as NominatimResult[]
  if (!data.length) return null

  const item = data[0]
  const a = item.address ?? {}
  const primary = item.display_name.split(',')[0].trim()
  const locality = a.city || a.town || a.village || a.state || ''
  const cc = (a.country_code || '').toUpperCase()
  const parts = [primary]
  if (locality && locality !== primary) parts.push(locality)
  if (cc) parts.push(cc)

  return { lat: parseFloat(item.lat), lon: parseFloat(item.lon), displayName: parts.join(', ') }
}

/**
 * Resolves any user query to lat/lon + display name.
 * Handles GPS text ("lat,lon"), US ZIP (5 digits), landmarks/POIs and
 * cities (Nominatim), with OWM geocode as a final fallback.
 */
export async function resolveLocation(query: string): Promise<ResolvedLocation | null> {
  // 1. GPS coordinate text: "25.1972,55.2744" or "-33.8568, 151.2153"
  const coordMatch = query.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/)
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1])
    const lon = parseFloat(coordMatch[2])
    if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      const geo = await reverseGeocode(lat, lon)
      const displayName = geo[0]
        ? `${geo[0].name}${geo[0].state ? ', ' + geo[0].state : ''}, ${geo[0].country}`
        : `${lat}, ${lon}`
      return { lat, lon, displayName }
    }
  }

  // 2. US ZIP code: exactly 5 digits
  if (/^\d{5}$/.test(query)) {
    const url = `${BASE}/geo/1.0/zip?zip=${query},US&appid=${key()}`
    const res = await fetch(url)
    if (res.ok) {
      const data = await res.json()
      if (data.lat) {
        return { lat: data.lat, lon: data.lon, displayName: `${data.name ?? query}, US` }
      }
    }
    // Fall through to general geocode if OWM ZIP endpoint misses
  }

  // 3. Free-text (city, landmark, POI, address) — Nominatim first so
  //    landmarks resolve correctly; OWM geocode as a fallback.
  const osm = await nominatimSearch(query).catch(() => null)
  if (osm) return osm

  const geo = await geocode(query)
  if (geo.length === 0) return null
  return {
    lat: geo[0].lat,
    lon: geo[0].lon,
    displayName: `${geo[0].name}${geo[0].state ? ', ' + geo[0].state : ''}, ${geo[0].country}`,
  }
}

export interface RangeAggregate {
  temp: number
  feelsLike: number
  humidity: number
  windSpeed: number
  description: string
  iconCode: string
  tempMin: number
  tempMax: number
  sampleCount: number
}

/**
 * Aggregates forecast data over a date range [startISO, endISO].
 * Returns averaged conditions for the 3-hourly forecast points that fall
 * inside the range, or null if the range has no overlap with the
 * 5-day forecast window (e.g. a past date) — caller should fall back
 * to a current-weather snapshot.
 */
export async function getRangeWeather(
  lat: number, lon: number, startISO: string, endISO: string, units = 'metric'
): Promise<RangeAggregate | null> {
  const forecast = await getForecast(lat, lon, units)

  const start = new Date(startISO); start.setHours(0, 0, 0, 0)
  const end = new Date(endISO); end.setHours(23, 59, 59, 999)

  const inRange = forecast.list.filter(i => {
    const t = i.dt * 1000
    return t >= start.getTime() && t <= end.getTime()
  })
  if (inRange.length === 0) return null

  const avg = (arr: number[]) => arr.reduce((s, x) => s + x, 0) / arr.length
  const round2 = (n: number) => Math.round(n * 100) / 100

  // representative condition = forecast point nearest the range midpoint
  const mid = (start.getTime() + end.getTime()) / 2
  const rep = inRange.reduce((best, i) =>
    Math.abs(i.dt * 1000 - mid) < Math.abs(best.dt * 1000 - mid) ? i : best, inRange[0])

  return {
    temp: round2(avg(inRange.map(i => i.main.temp))),
    feelsLike: round2(avg(inRange.map(i => i.main.feels_like))),
    humidity: Math.round(avg(inRange.map(i => i.main.humidity))),
    windSpeed: round2(avg(inRange.map(i => i.wind.speed))),
    description: rep.weather[0].description,
    iconCode: rep.weather[0].icon,
    tempMin: round2(Math.min(...inRange.map(i => i.main.temp_min))),
    tempMax: round2(Math.max(...inRange.map(i => i.main.temp_max))),
    sampleCount: inRange.length,
  }
}

export interface StorableWeather {
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  tempMin: number
  tempMax: number
  description: string
  iconCode: string
  source: string
  rawData: string
}

/**
 * Builds the weather fields to persist for a saved record.
 * Prefers a forecast average across the requested date range; if the
 * range has no forecast coverage (past dates / beyond 5 days), falls
 * back to a live current-weather snapshot. `source` records which path
 * was taken so the UI can label it honestly.
 */
export async function weatherForRange(
  lat: number, lon: number, startISO: string, endISO: string
): Promise<StorableWeather> {
  const range = await getRangeWeather(lat, lon, startISO, endISO, 'metric')
  if (range) {
    return {
      temperature: range.temp,
      feelsLike: range.feelsLike,
      humidity: range.humidity,
      windSpeed: range.windSpeed,
      tempMin: range.tempMin,
      tempMax: range.tempMax,
      description: range.description,
      iconCode: range.iconCode,
      source: 'forecast',
      rawData: JSON.stringify({ mode: 'forecast-range', samples: range.sampleCount, ...range }),
    }
  }

  const w = await getCurrentWeather(lat, lon, 'metric')
  return {
    temperature: w.main.temp,
    feelsLike: w.main.feels_like,
    humidity: w.main.humidity,
    windSpeed: w.wind.speed,
    tempMin: w.main.temp_min,
    tempMax: w.main.temp_max,
    description: w.weather[0].description,
    iconCode: w.weather[0].icon,
    source: 'current',
    rawData: JSON.stringify({ mode: 'current-snapshot', ...w }),
  }
}

export function groupForecastByDay(list: ForecastItem[]): ForecastItem[][] {
  const days: Record<string, ForecastItem[]> = {}
  for (const item of list) {
    const day = item.dt_txt.split(' ')[0]
    if (!days[day]) days[day] = []
    days[day].push(item)
  }
  return Object.values(days).slice(0, 5)
}
