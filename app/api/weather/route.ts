import { NextRequest } from 'next/server'
import { resolveLocation, reverseGeocode, getCurrentWeather } from '@/lib/openweather'

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  const query = params.get('location')?.trim()
  const latParam = params.get('lat')
  const lonParam = params.get('lon')
  const units = (params.get('units') ?? 'metric') as 'metric' | 'imperial'

  try {
    let lat: number, lon: number, displayName: string

    if (latParam && lonParam) {
      lat = parseFloat(latParam)
      lon = parseFloat(lonParam)
      const geo = await reverseGeocode(lat, lon)
      displayName = geo[0] ? `${geo[0].name}, ${geo[0].country}` : `${lat},${lon}`
    } else if (query) {
      const loc = await resolveLocation(query)
      if (!loc) return Response.json({ error: 'Location not found' }, { status: 404 })
      lat = loc.lat
      lon = loc.lon
      displayName = loc.displayName
    } else {
      return Response.json({ error: 'Provide ?location= or ?lat=&lon=' }, { status: 400 })
    }

    const weather = await getCurrentWeather(lat, lon, units)
    return Response.json({ ...weather, displayName, units })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Weather fetch error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
