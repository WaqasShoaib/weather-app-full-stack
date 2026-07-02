import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { resolveLocation, weatherForRange } from '@/lib/openweather'

const UpdateSchema = z.object({
  location: z.string().min(1).optional(),
  startDate: z.string().refine(v => !isNaN(Date.parse(v)), 'Invalid startDate').optional(),
  endDate: z.string().refine(v => !isNaN(Date.parse(v)), 'Invalid endDate').optional(),
}).refine(d => {
  if (d.startDate && d.endDate) return new Date(d.startDate) <= new Date(d.endDate)
  return true
}, { message: 'startDate must be before or equal to endDate', path: ['startDate'] })

interface Ctx { params: Promise<{ id: string }> }

async function resolveId(ctx: Ctx) {
  const { id } = await ctx.params
  const n = parseInt(id)
  if (isNaN(n)) return null
  return n
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const id = await resolveId(ctx)
  if (!id) return Response.json({ error: 'Invalid id' }, { status: 400 })

  try {
    const record = await prisma.weatherRecord.findUnique({ where: { id } })
    if (!record) return Response.json({ error: 'Record not found' }, { status: 404 })
    return Response.json(record)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'DB error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const id = await resolveId(ctx)
  if (!id) return Response.json({ error: 'Invalid id' }, { status: 400 })

  try {
    const body = await req.json()
    const parsed = UpdateSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }
    const { location, startDate, endDate } = parsed.data

    // need the existing row to merge partial edits
    const existing = await prisma.weatherRecord.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'Record not found' }, { status: 404 })

    // resolve final location / coordinates
    let lat = existing.latitude
    let lon = existing.longitude
    let displayName = existing.location
    if (location) {
      const loc = await resolveLocation(location)
      if (!loc) return Response.json({ error: `Location not found: "${location}"` }, { status: 404 })
      lat = loc.lat
      lon = loc.lon
      displayName = loc.displayName
    }

    // merge dates, then validate the effective range
    const finalStart = startDate ?? existing.startDate.toISOString()
    const finalEnd = endDate ?? existing.endDate.toISOString()
    if (new Date(finalStart) > new Date(finalEnd)) {
      return Response.json({ error: 'startDate must be before or equal to endDate' }, { status: 400 })
    }

    // recompute weather for the effective location + range
    const weather = await weatherForRange(lat, lon, finalStart, finalEnd)

    const record = await prisma.weatherRecord.update({
      where: { id },
      data: {
        location: displayName,
        latitude: lat,
        longitude: lon,
        startDate: new Date(finalStart),
        endDate: new Date(finalEnd),
        ...weather,
      },
    })
    return Response.json(record)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Update error'
    const notFound = msg.includes('Record to update not found') ||
      msg.includes('No WeatherRecord found') ||
      (err as { code?: string }).code === 'P2025'
    if (notFound) {
      return Response.json({ error: 'Record not found' }, { status: 404 })
    }
    return Response.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const id = await resolveId(ctx)
  if (!id) return Response.json({ error: 'Invalid id' }, { status: 400 })

  try {
    await prisma.weatherRecord.delete({ where: { id } })
    return new Response(null, { status: 204 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Delete error'
    const notFound = msg.includes('Record to delete does not exist') ||
      msg.includes('No WeatherRecord found') ||
      msg.includes('RecordNotFound') ||
      (err as { code?: string }).code === 'P2025'
    if (notFound) {
      return Response.json({ error: 'Record not found' }, { status: 404 })
    }
    return Response.json({ error: msg }, { status: 500 })
  }
}
