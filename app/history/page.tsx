import { prisma } from '@/lib/prisma'
import WeatherHistory from '@/components/WeatherHistory'
import ExportMenu from '@/components/ExportMenu'
import AboutBanner from '@/components/AboutBanner'

export const dynamic = 'force-dynamic'

interface DBRecord {
  id: number
  location: string
  latitude: number
  longitude: number
  startDate: Date
  endDate: Date
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  tempMin: number | null
  tempMax: number | null
  source: string
  description: string
  iconCode: string
  rawData: string
  createdAt: Date
  updatedAt: Date
}

export default async function HistoryPage() {
  const rows = await prisma.weatherRecord.findMany({
    orderBy: { createdAt: 'desc' },
  }) as DBRecord[]

  const records = rows.map(r => ({
    id: r.id,
    location: r.location,
    latitude: r.latitude,
    longitude: r.longitude,
    startDate: r.startDate.toISOString(),
    endDate: r.endDate.toISOString(),
    temperature: r.temperature,
    feelsLike: r.feelsLike,
    humidity: r.humidity,
    windSpeed: r.windSpeed,
    tempMin: r.tempMin,
    tempMax: r.tempMax,
    source: r.source,
    description: r.description,
    iconCode: r.iconCode,
    createdAt: r.createdAt.toISOString(),
  }))

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="label mb-2">Saved records · CRUD</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">Weather History</h1>
        </div>
        <ExportMenu />
      </div>

      <WeatherHistory initialRecords={records} />

      <AboutBanner />
    </div>
  )
}
