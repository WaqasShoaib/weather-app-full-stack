import { NextRequest } from 'next/server'
import { resolveLocation, reverseGeocode, getForecast, groupForecastByDay } from '@/lib/openweather'

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  const query = params.get('location')?.trim()
  const latParam = params.get('lat')
  const lonParam = params.get('lon')
  const units = (params.get('units') ?? 'metric') as 'metric' | 'imperial'

  try {
    let lat: number, lon: number

    if (latParam && lonParam) {
      lat = parseFloat(latParam)
      lon = parseFloat(lonParam)
    } else if (query) {
      const loc = await resolveLocation(query)
      if (!loc) return Response.json({ error: 'Location not found' }, { status: 404 })
      lat = loc.lat
      lon = loc.lon
    } else {
      return Response.json({ error: 'Provide ?location= or ?lat=&lon=' }, { status: 400 })
    }

    const forecast = await getForecast(lat, lon, units)
    const days = groupForecastByDay(forecast.list)
    return Response.json({ city: forecast.city, days, units })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Forecast fetch error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
