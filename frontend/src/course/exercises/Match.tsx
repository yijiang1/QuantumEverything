import { useEffect, useState } from 'react'
import type { MatchExercise } from '../types'
import { chip, chipIdle, useShuffled, type ExProps } from './common'

// Tap one card on each side to pair them. A right pair locks in; a wrong one flashes and
// counts as a slip, and any slip makes the whole item go to the review pile.
export default function Match({ ex, locked, onAnswer }: ExProps<MatchExercise>) {
  const left = useShuffled(ex.pairs.map((_, i) => i))
  const right = useShuffled(ex.pairs.map((_, i) => i))
  const [selL, setSelL] = useState<number | null>(null)
  const [selR, setSelR] = useState<number | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [wrong, setWrong] = useState<[number, number] | null>(null)
  const [slips, setSlips] = useState(0)

  useEffect(() => {
    if (selL === null || selR === null) return
    if (selL === selR) {
      const next = new Set(done).add(selL)
      setDone(next)
      if (next.size === ex.pairs.length) onAnswer({ ready: true, correct: slips === 0 })
    } else {
      setWrong([selL, selR])
      setSlips(s => s + 1)
      setTimeout(() => setWrong(null), 600)
    }
    setSelL(null)
    setSelR(null)
  }, [selL, selR]) // eslint-disable-line react-hooks/exhaustive-deps

  const card = (i: number, side: 0 | 1) => {
    const text = ex.pairs[i][side]
    const isDone = done.has(i)
    const isSel = side === 0 ? selL === i : selR === i
    const isWrong = wrong !== null && wrong[side] === i
    const look = isDone ? 'border-emerald-300 bg-emerald-50 text-emerald-800 opacity-70'
      : isWrong ? 'border-rose-400 bg-rose-50 text-rose-900'
      : isSel ? 'border-brand-500 bg-brand-50 text-gray-900' : chipIdle
    return (
      <button
        key={`${side}-${i}`}
        disabled={locked || isDone}
        aria-pressed={isSel}
        onClick={() => (side === 0 ? setSelL(isSel ? null : i) : setSelR(isSel ? null : i))}
        className={`${chip} ${look} w-full text-center`}
      >
        {text}
      </button>
    )
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="space-y-2">{left.map(i => card(i, 0))}</div>
        <div className="space-y-2">{right.map(i => card(i, 1))}</div>
      </div>
      {slips > 0 && !locked && <p className="text-xs text-gray-500">{slips} wrong {slips === 1 ? 'pair' : 'pairs'} so far</p>}
    </div>
  )
}
