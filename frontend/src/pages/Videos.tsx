import { useState } from 'react'
import { CirclePlay } from 'lucide-react'
import { loadData, loadVideos, useData, formatDate, type Meta, type Video, type VideoKind } from '../lib/data'

const KIND_LABELS: Record<VideoKind, string> = {
  news: 'News',
  explainer: 'Explainer',
  lecture: 'Lecture',
  interview: 'Interview',
  demo: 'Demo',
  other: 'Other',
}

function length(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export function VideoList({ videos, full = false }: { videos: Video[]; full?: boolean }) {
  return (
    <div className="space-y-2">
      {videos.map(v => (
        <article key={v.id} className="bg-surface border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 sm:gap-4">
          <a
            href={`https://www.youtube.com/watch?v=${v.id}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-hidden="true"
            tabIndex={-1}
            className="relative block shrink-0 w-full max-w-80 sm:w-48 aspect-video self-start rounded-lg overflow-hidden bg-gray-100"
          >
            {v.thumbnail && <img src={v.thumbnail} alt="" loading="lazy" className="w-full h-full object-contain" />}
          </a>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-x-2 gap-y-1 mb-1.5 flex-wrap text-xs text-gray-400">
              <span className="px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">{KIND_LABELS[v.kind] ?? 'Other'}</span>
              <span>{v.channel} on YouTube</span>
              <span>{formatDate(v.published)}</span>
              <span className="tabular-nums">{length(v.seconds)}</span>
            </div>
            <h3 className="font-medium text-gray-900 leading-snug break-words">
              <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand-700 transition-colors">
                {v.title}
              </a>
            </h3>
            <p className={`text-sm text-gray-600 mt-1 ${full ? '' : 'line-clamp-2'}`}>
              <span className="text-gray-400">AI summary: </span>{v.summary}
            </p>
            {full && v.key_points.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm text-gray-600 list-disc pl-5">
                {v.key_points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

export default function Videos() {
  const { data: videos, loading } = useData(loadVideos)
  const { data: meta } = useData(() => loadData<Meta>('meta.json'))
  const [kind, setKind] = useState<VideoKind | ''>('')

  const kinds = (Object.keys(KIND_LABELS) as VideoKind[]).filter(k => videos?.some(v => v.kind === k))
  const items = (videos ?? []).filter(v => !kind || v.kind === kind)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quantum Videos</h1>
        <p className="text-gray-500 text-sm">
          Recent YouTube videos about quantum computing and technology, checked daily.
          {meta && ` Updated ${formatDate(meta.generated_at)}.`}
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Google's Gemini writes the summaries from the videos and can get details wrong, so watch the video before relying on one.
        </p>
      </div>

      {kinds.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {(['', ...kinds] as const).map(k => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                kind === k ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-gray-300 text-gray-500 hover:border-gray-400'
              }`}
            >
              {k ? KIND_LABELS[k] : 'All videos'}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-center text-gray-500 py-12">Loading…</p>
      ) : items.length === 0 ? (
        <div className="text-center text-gray-500 py-16">
          <CirclePlay className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p className="mb-1">No videos yet.</p>
          <p className="text-sm">New ones appear after a daily refresh finds and summarizes them.</p>
        </div>
      ) : (
        <VideoList videos={items} full />
      )}

      <p className="text-xs text-gray-400">
        Video titles, thumbnails and details come from YouTube through YouTube API Services. See the{' '}
        <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">YouTube Terms of Service</a>{' '}
        and the{' '}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">Google Privacy Policy</a>.
      </p>
    </div>
  )
}
