import { NextRequest } from 'next/server'
import { geocode } from '@/lib/openweather'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim()
  if (!q) return Response.json({ error: 'Missing query parameter: q' }, { status: 400 })

  try {
    const results = await geocode(q)
    if (results.length === 0) return Response.json({ error: 'Location not found' }, { status: 404 })
    return Response.json(results)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Geocode error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
