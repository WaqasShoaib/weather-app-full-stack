import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const location = req.nextUrl.searchParams.get('location')?.trim()
  if (!location) return Response.json({ error: 'Missing ?location=' }, { status: 400 })

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey || apiKey === 'your_youtube_data_api_v3_key_here') {
    return Response.json({ videos: [], message: 'YouTube API key not configured' })
  }

  try {
    const query = encodeURIComponent(`${location} travel tourism`)
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=3&key=${apiKey}`
    const res = await fetch(url)
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      return Response.json({ error: err.error?.message ?? 'YouTube API error' }, { status: res.status })
    }
    const data = await res.json()
    const videos = (data.items ?? []).map((item: { id: { videoId: string }; snippet: { title: string; description: string; thumbnails: { medium: { url: string } } } }) => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium.url,
    }))
    return Response.json({ videos })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'YouTube fetch error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
