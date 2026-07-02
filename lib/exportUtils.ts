type ExportFormat = 'json' | 'csv' | 'xml' | 'markdown'

interface WeatherRecord {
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

function toFlatRecord(r: WeatherRecord) {
  return {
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
    updatedAt: r.updatedAt.toISOString(),
  }
}

export function exportRecords(records: WeatherRecord[], format: ExportFormat): { content: string; mime: string; filename: string } {
  const flat = records.map(toFlatRecord)

  if (format === 'json') {
    return {
      content: JSON.stringify(flat, null, 2),
      mime: 'application/json',
      filename: 'weather-records.json',
    }
  }

  if (format === 'csv') {
    const headers = Object.keys(flat[0] ?? {})
    const rows = flat.map(r => headers.map(h => JSON.stringify((r as Record<string, unknown>)[h] ?? '')).join(','))
    return {
      content: [headers.join(','), ...rows].join('\n'),
      mime: 'text/csv',
      filename: 'weather-records.csv',
    }
  }

  if (format === 'xml') {
    const items = flat
      .map(r => {
        const fields = Object.entries(r)
          .map(([k, v]) => `    <${k}>${String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</${k}>`)
          .join('\n')
        return `  <record>\n${fields}\n  </record>`
      })
      .join('\n')
    return {
      content: `<?xml version="1.0" encoding="UTF-8"?>\n<weatherRecords>\n${items}\n</weatherRecords>`,
      mime: 'application/xml',
      filename: 'weather-records.xml',
    }
  }

  if (format === 'markdown') {
    if (flat.length === 0) {
      return { content: '# Weather Records\n\nNo records found.', mime: 'text/markdown', filename: 'weather-records.md' }
    }
    const headers = Object.keys(flat[0])
    const headerRow = `| ${headers.join(' | ')} |`
    const sepRow = `| ${headers.map(() => '---').join(' | ')} |`
    const rows = flat.map(r => `| ${headers.map(h => String((r as Record<string, unknown>)[h] ?? '')).join(' | ')} |`)
    return {
      content: `# Weather Records\n\n${[headerRow, sepRow, ...rows].join('\n')}`,
      mime: 'text/markdown',
      filename: 'weather-records.md',
    }
  }

  throw new Error(`Unsupported format: ${format}`)
}
