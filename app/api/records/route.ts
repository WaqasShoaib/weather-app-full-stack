import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { resolveLocation, weatherForRange } from '@/lib/openweather'

const CreateSchema = z.object({
  location: z.string().min(1, 'Location is required'),
  startDate: z.string().refine(v => !isNaN(Date.parse(v)), 'Invalid startDate'),
  endDate: z.string().refine(v => !isNaN(Date.parse(v)), 'Invalid endDate'),
}).refine(d => new Date(d.startDate) <= new Date(d.endDate), {
  message: 'startDate must be before or equal to endDate',
  path: ['startDate'],
})

export async function GET() {
  try {
    const records = await prisma.weatherRecord.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return Response.json(records)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Database error'
    return Response.json({ error: msg }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = CreateSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }
    const { location, startDate, endDate } = parsed.data

    const loc = await resolveLocation(location)
    if (!loc) {
      return Response.json({ error: `Location not found: "${location}"` }, { status: 404 })
    }

    const weather = await weatherForRange(loc.lat, loc.lon, startDate, endDate)

    const record = await prisma.weatherRecord.create({
      data: {
        location: loc.displayName,
        latitude: loc.lat,
        longitude: loc.lon,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        ...weather,
      },
    })
    return Response.json(record, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Create error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
