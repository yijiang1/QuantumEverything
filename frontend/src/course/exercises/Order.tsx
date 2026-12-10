import { useState, type DragEvent } from 'react'
import type { OrderExercise } from '../types'
import { chip, chipIdle, useShuffled, type ExProps } from './common'

// A word bank, as in Duolingo: tap cards to place them, tap a placed card to send it back.
// With a mouse the cards can also be dragged into place or reordered.
export default function Order({ ex, locked, onAnswer }: ExProps<OrderExercise>) {
  const all = [...ex.steps, ...(ex.distractors ?? [])]
  const bank = useShuffled(all.map((_, i) => i))
  const [placed, setPlaced] = useState<number[]>([])

  const update = (next: number[]) => {
    setPlaced(next)
    onAnswer({
      ready: next.length === ex.steps.length,
      correct: next.length === ex.steps.length && next.every((c, i) => c === i),
    })
  }
  const place = (c: number, at = placed.length) => {
    const rest = placed.filter(x => x !== c)
    update([...rest.slice(0, at), c, ...rest.slice(at)])
  }
  const remove = (c: number) => update(placed.filter(x => x !== c))

  const drag = (c: number) => (e: DragEvent) => { e.dataTransfer.setData('text/plain', String(c)) }
  const dropAt = (at: number) => (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const c = Number(e.dataTransfer.getData('text/plain'))
    if (!Number.isNaN(c) && !locked) place(c, at)
  }

  return (
    <div className="space-y-4">
      <ol
        onDragOver={e => e.preventDefault()}
        onDrop={dropAt(placed.length)}
        aria-label="Your order"
        className="min-h-[8rem] rounded-xl border-2 border-dashed border-gray-300 p-2 space-y-2"
      >
        {placed.length === 0 && <li className="text-sm text-gray-400 p-2 list-none">Tap or drag the cards here in order.</li>}
        {placed.map((c, i) => {
          const look = locked ? (c === i ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-rose-400 bg-rose-50 text-rose-900') : chipIdle
          return (
            <li key={c} className="list-none" onDragOver={e => e.preventDefault()} onDrop={dropAt(i)}>
              <button draggable={!locked} onDragStart={drag(c)} disabled={locked} onClick={() => remove(c)} className={`${chip} ${look} w-full flex gap-3`}>
                <span className="text-gray-400 tabular-nums">{i + 1}.</span>{all[c]}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap gap-2" aria-label="Cards to place">
        {bank.map(c => placed.includes(c)
          ? <span key={c} className={`${chip} border-gray-200 bg-gray-100 text-transparent`} aria-hidden="true">{all[c]}</span>
          : <button key={c} draggable={!locked} onDragStart={drag(c)} disabled={locked} onClick={() => place(c)} className={`${chip} ${chipIdle}`}>{all[c]}</button>)}
      </div>
      {locked && placed.some((c, i) => c !== i) && (
        <div className="text-sm text-gray-600">
          <p className="font-medium text-gray-700">Right order:</p>
          <ol className="list-decimal list-inside">{ex.steps.map(s => <li key={s}>{s}</li>)}</ol>
        </div>
      )}
    </div>
  )
}
