'use client'

import { Play } from 'lucide-react'

interface Video {
  videoId: string
  title: string
  thumbnail: string
}

interface Props {
  videos: Video[]
  locationName: string
}

export default function YouTubePanel({ videos, locationName }: Props) {
  if (videos.length === 0) return null

  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-hairline pb-3 mb-px">
        <h3 className="font-display text-lg font-semibold tracking-tight text-ink">Videos: {locationName}</h3>
        <span className="label">YouTube</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-hairline frame border-t-0">
        {videos.map(v => (
          <a
            key={v.videoId}
            href={`https://www.youtube.com/watch?v=${v.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-surface hover:bg-paper transition-colors"
          >
            <div className="relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.thumbnail} alt={v.title} className="w-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-300" />
              <div className="absolute inset-0 flex items-center justify-center bg-ink/10 group-hover:bg-ink/25 transition-colors">
                <div className="w-11 h-11 flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                  <Play className="w-4 h-4 text-white ml-0.5" fill="currentColor" />
                </div>
              </div>
            </div>
            <div className="p-3">
              <p className="font-mono-ui text-xs text-ink line-clamp-2 leading-snug">{v.title}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
