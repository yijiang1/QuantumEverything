import { useState } from 'react'
import { ket, shots, type State } from '../qubit'

/** Probability of 0 and 1 as two bars, with the state written above them. */
export function ProbBars({ state }: { state: State }) {
  const p = [state[0] ** 2, state[1] ** 2]
  return (
    <div className="space-y-1.5">
      <div className="text-lg text-gray-900 tabular-nums" aria-live="polite">{ket(state)}</div>
      {p.map((x, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="w-12 text-gray-500">P({i})</span>
          <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
            <div className={`h-full rounded-full ${i ? 'bg-violet-500' : 'bg-brand-500'} transition-[width] duration-300`} style={{ width: `${x * 100}%` }} />
          </div>
          <span className="w-12 text-right tabular-nums text-gray-700">{Math.round(x * 100)}%</span>
        </div>
      ))}
    </div>
  )
}

/** "Run 100 shots" and the counts it gives. `onRun` lets an exercise know shots were taken. */
export function Shots({ p1, onRun, disabled }: { p1: number; onRun?: () => void; disabled?: boolean }) {
  const [res, setRes] = useState<{ zeros: number; ones: number } | null>(null)
  const runIt = () => { setRes(shots(p1, 100)); onRun?.() }
  return (
    <div className="space-y-2">
      <button onClick={runIt} disabled={disabled} className="rounded-xl border-2 border-gray-300 px-4 min-h-11 text-sm font-medium text-gray-800 hover:border-brand-400 disabled:opacity-60">
        {res ? 'Run 100 more shots' : 'Run 100 shots'}
      </button>
      {res && (
        <div className="flex items-end gap-4 h-24" aria-live="polite" aria-label={`${res.zeros} zeros and ${res.ones} ones`}>
          {[res.zeros, res.ones].map((n, i) => (
            <div key={i} className="flex flex-col items-center justify-end h-full w-14">
              <span className="text-xs tabular-nums text-gray-700">{n}</span>
              <div className={`w-full rounded-t-md ${i ? 'bg-violet-500' : 'bg-brand-500'}`} style={{ height: `${Math.max(n, 1) * 0.7}%` }} />
              <span className="text-xs text-gray-500 mt-1">{i}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
