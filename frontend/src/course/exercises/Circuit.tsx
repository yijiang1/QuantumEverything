import { useState, type DragEvent } from 'react'
import type { CircuitExercise, GateName } from '../types'
import { ket, p1, run } from '../qubit'
import { ProbBars, Shots } from './StateView'
import type { ExProps } from './common'

const GATE_LOOK: Record<GateName, string> = {
  X: 'bg-rose-100 text-rose-800 border-rose-300',
  H: 'bg-brand-100 text-brand-800 border-brand-300',
  Z: 'bg-amber-100 text-amber-800 border-amber-300',
}

// A one-wire circuit builder: drag gates onto the wire (or tap a gate to fill the next empty
// slot, and tap a placed gate to take it off). The state after every gate is shown under the
// wire, so the learner can step through it like a computer would.
export default function Circuit({ ex, locked, onAnswer }: ExProps<CircuitExercise>) {
  const [slots, setSlots] = useState<(GateName | null)[]>(() => Array(ex.slots).fill(null))
  const [ranShots, setRanShots] = useState(false)
  const gates = slots.filter((g): g is GateName => g !== null)
  const states = run(gates)
  const final = states[states.length - 1]

  const judge = (next: (GateName | null)[], shotsDone: boolean) => {
    const gs = next.filter((g): g is GateName => g !== null)
    const s = run(gs)
    const hitTarget = Math.abs(p1(s[s.length - 1]) - ex.targetP1) < 0.01
    const usesOk = !ex.uses || (Object.entries(ex.uses) as [GateName, number][]).every(([g, n]) => gs.filter(x => x === g).length === n)
      && gs.length === Object.values(ex.uses).reduce((a, b) => a + (b ?? 0), 0)
    onAnswer({ ready: gs.length > 0 && (!ex.needShots || shotsDone), correct: hitTarget && usesOk })
  }
  const set = (next: (GateName | null)[]) => { setSlots(next); setRanShots(false); judge(next, false) }
  const put = (g: GateName, at?: number) => {
    const i = at ?? slots.indexOf(null)
    if (i < 0 || locked) return
    const next = slots.slice()
    next[i] = g
    set(next)
  }
  const take = (i: number) => { if (!locked) { const next = slots.slice(); next[i] = null; set(next) } }
  const drop = (i: number) => (e: DragEvent) => {
    e.preventDefault()
    const g = e.dataTransfer.getData('text/plain') as GateName
    if (ex.palette.includes(g)) put(g, i)
  }

  // State after each slot, skipping empty ones.
  let k = 0
  const after = slots.map(g => (g ? states[++k] : null))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" aria-label="Gates">
        {ex.palette.map(g => (
          <button
            key={g}
            draggable={!locked}
            onDragStart={e => e.dataTransfer.setData('text/plain', g)}
            onClick={() => put(g)}
            disabled={locked}
            aria-label={`Add ${g} gate`}
            className={`w-12 h-12 rounded-lg border-2 font-semibold text-lg ${GATE_LOOK[g]} disabled:opacity-60`}
          >
            {g}
          </button>
        ))}
        <span className="text-xs text-gray-500 self-center">Tap or drag a gate onto the wire. Tap a placed gate to remove it.</span>
      </div>

      <div className="overflow-x-auto">
        <div className="relative flex items-start gap-3 min-w-max py-2">
          <div className="absolute left-0 right-0 top-[2.1rem] h-0.5 bg-gray-400" aria-hidden="true" />
          <div className="relative w-12 h-12 flex items-center justify-center rounded-lg bg-surface border border-gray-300 text-gray-700">|0⟩</div>
          {slots.map((g, i) => (
            <div key={i} className="relative flex flex-col items-center gap-1 w-24">
              <button
                onDragOver={e => e.preventDefault()}
                onDrop={drop(i)}
                onClick={() => take(i)}
                disabled={locked || !g}
                aria-label={g ? `Remove ${g} from step ${i + 1}` : `Empty step ${i + 1}`}
                className={`w-12 h-12 rounded-lg border-2 font-semibold text-lg ${g ? GATE_LOOK[g] : 'border-dashed border-gray-300 bg-surface text-gray-300'}`}
              >
                {g ?? '+'}
              </button>
              <span className="text-[11px] text-gray-500 text-center leading-tight min-h-[2rem]">{after[i] ? ket(after[i]!) : ''}</span>
            </div>
          ))}
          <div className="relative w-12 h-12 flex items-center justify-center rounded-lg bg-surface border border-gray-300 text-gray-600" aria-label="Measure">
            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 17a8 8 0 0 1 16 0" /><path d="M12 17l5-7" /></svg>
          </div>
        </div>
      </div>

      <ProbBars state={final} />
      <Shots p1={p1(final)} disabled={locked || gates.length === 0} onRun={() => { setRanShots(true); judge(slots, true) }} />
      {ex.needShots && !ranShots && gates.length > 0 && !locked && <p className="text-xs text-gray-500">Run the shots to finish.</p>}
    </div>
  )
}
