import { useCallback, useState } from 'react'
import type { ChoiceExercise } from '../types'
import { chip, chipIdle, useNumberKeys, useShuffled, type ExProps } from './common'
import { Art } from '../art'

export default function Choice({ ex, locked, onAnswer }: ExProps<ChoiceExercise>) {
  const keepOrder = ex.options.length === 2 && ex.options[0] === 'True'
  const order = useShuffled(ex.options.map((_, i) => i), keepOrder)
  const [sel, setSel] = useState<number | null>(null)
  const pick = useCallback((pos: number) => {
    if (locked) return
    setSel(pos)
    onAnswer({ ready: true, correct: order[pos] === ex.answer })
  }, [locked, onAnswer, order, ex.answer])
  useNumberKeys(order.length, pick, !locked)

  if (ex.optionArt) {
    // Picture cards: tap the picture.
    return (
      <div className="space-y-4">
        {ex.art && <Art name={ex.art} className="w-full max-w-xs mx-auto h-40" />}
        <div className={`grid gap-3 ${order.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`} role="radiogroup" aria-label="Answers">
          {order.map((orig, pos) => {
            const chosen = sel === pos
            const right = orig === ex.answer
            let look = chosen ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-surface hover:bg-gray-50'
            if (locked && right) look = 'border-emerald-500 bg-emerald-50'
            else if (locked && chosen) look = 'border-rose-400 bg-rose-50'
            return (
              <button key={orig} role="radio" aria-checked={chosen} disabled={locked} onClick={() => pick(pos)} className={`rounded-2xl border-2 border-b-4 p-3 flex flex-col items-center gap-2 text-gray-900 font-semibold ${look}`}>
                <Art name={ex.optionArt![orig]} className="w-full h-24" />
                <span>{ex.options[orig]}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
    {ex.art && <Art name={ex.art} className="w-full max-w-xs mx-auto h-40" />}
    <div className="grid gap-2" role="radiogroup" aria-label="Answers">
      {order.map((orig, pos) => {
        const chosen = sel === pos
        const right = orig === ex.answer
        let look = chosen ? 'border-brand-500 bg-brand-50 text-gray-900' : chipIdle
        if (locked && right) look = 'border-emerald-500 bg-emerald-50 text-emerald-900'
        else if (locked && chosen) look = 'border-rose-400 bg-rose-50 text-rose-900'
        return (
          <button key={orig} role="radio" aria-checked={chosen} disabled={locked} onClick={() => pick(pos)} className={`${chip} ${look} flex items-center gap-3`}>
            <span className="hidden sm:flex w-6 h-6 shrink-0 items-center justify-center rounded-md border border-gray-300 text-xs text-gray-500">{pos + 1}</span>
            <span>{ex.options[orig]}</span>
          </button>
        )
      })}
    </div>
    </div>
  )
}
