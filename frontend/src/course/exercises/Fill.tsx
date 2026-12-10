import { useState } from 'react'
import type { FillExercise } from '../types'
import type { ExProps } from './common'

function parse(s: string) {
  const t = s.replace(/[%\s]/g, '').replace(',', '.')
  if (!t) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

export default function Fill({ ex, locked, onAnswer }: ExProps<FillExercise>) {
  const [v, setV] = useState('')
  const [hint, setHint] = useState(false)
  const tol = ex.tolerance ?? 0
  const change = (s: string) => {
    setV(s)
    const n = parse(s)
    onAnswer({ ready: n !== null, correct: n !== null && ex.accept.some(a => Math.abs(a - n) <= (a < 1 ? tol / 100 : tol)) })
  }
  return (
    <div className="space-y-3">
      <label className="flex flex-wrap items-center gap-2 text-lg text-gray-900">
        {ex.before && <span>{ex.before}</span>}
        <input
          value={v}
          onChange={e => change(e.target.value)}
          disabled={locked}
          inputMode="decimal"
          autoFocus
          aria-label="Your answer"
          className="w-28 rounded-xl border-2 border-gray-300 bg-surface px-3 py-2 text-lg text-gray-900 tabular-nums focus:outline-none focus:border-brand-500 disabled:opacity-80"
        />
        {ex.after && <span>{ex.after}</span>}
      </label>
      {locked && <p className="text-sm text-gray-600">Answer: {ex.accept[0]}{ex.after ?? ''}</p>}
      {ex.hint && !locked && (
        hint
          ? <p className="text-sm text-gray-600">{ex.hint}</p>
          : <button onClick={() => setHint(true)} className="text-sm text-brand-700 hover:underline min-h-0">Show a hint</button>
      )}
    </div>
  )
}
