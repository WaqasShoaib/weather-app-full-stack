'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'

const formats = [
  { label: 'JSON', value: 'json' },
  { label: 'CSV', value: 'csv' },
  { label: 'XML', value: 'xml' },
  { label: 'Markdown', value: 'markdown' },
]

export default function ExportMenu() {
  const [open, setOpen] = useState(false)

  function download(format: string) {
    setOpen(false)
    window.open(`/api/export?format=${format}`, '_blank')
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 h-11 bg-ink text-paper text-sm font-medium hover:bg-ink/90 active:translate-y-px transition-all"
      >
        <Download className="w-4 h-4" strokeWidth={1.75} />
        Export Data
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-40 bg-surface border border-hairline shadow-[4px_4px_0_0_rgba(20,19,15,0.08)] z-50 pop">
          {formats.map(f => (
            <button
              key={f.value}
              onClick={() => download(f.value)}
              className="w-full text-left px-4 py-2.5 font-mono-ui text-sm text-ink hover:bg-ink hover:text-paper transition-colors border-b border-hairline last:border-b-0"
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
