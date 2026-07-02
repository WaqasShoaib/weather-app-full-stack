import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { exportRecords } from '@/lib/exportUtils'

export async function GET(req: NextRequest) {
  const format = (req.nextUrl.searchParams.get('format') ?? 'json') as 'json' | 'csv' | 'xml' | 'markdown'
  const allowed = ['json', 'csv', 'xml', 'markdown']
  if (!allowed.includes(format)) {
    return Response.json({ error: `Invalid format. Choose from: ${allowed.join(', ')}` }, { status: 400 })
  }

  try {
    const records = await prisma.weatherRecord.findMany({ orderBy: { createdAt: 'desc' } })
    const { content, mime, filename } = exportRecords(records, format)
    return new Response(content, {
      headers: {
        'Content-Type': `${mime}; charset=utf-8`,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Export error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
