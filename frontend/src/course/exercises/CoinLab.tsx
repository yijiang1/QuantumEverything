import { useRef, useState, type PointerEvent } from 'react'
import type { LabExercise } from '../types'
import { p1, type State } from '../qubit'
import { ProbBars, Shots } from './StateView'
import type { ExProps } from './common'

// The quantum coin lab: turn a dial (or drag the arrow) to set the state cos(θ/2)|0⟩ + sin(θ/2)|1⟩,
// measure once to see the state collapse, or run 100 shots. The circle is a slice of the
// Bloch sphere, which the course comes back to in unit 3.
export default function CoinLab({ ex, locked, onAnswer }: ExProps<LabExercise>) {
  const [deg, setDeg] = useState(45)
  const [seen, setSeen] = useState<0 | 1 | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const th = (deg * Math.PI) / 180
  const state: State = [Math.cos(th / 2), Math.sin(th / 2)]
  const shown: State = seen === null ? state : seen ? [0, 1] : [1, 0]
  const inRange = (p: number) => p >= ex.targetP1[0] && p <= ex.targetP1[1]

  const turn = (d: number) => {
    const v = Math.round(Math.min(180, Math.max(0, d)))
    setDeg(v)
    setSeen(null)
    onAnswer({ ready: false, correct: false })
  }
  const fromPointer = (e: PointerEvent) => {
    if (!svg.current || locked) return
    const r = svg.current.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    turn((Math.atan2(Math.abs(dx), -dy) * 180) / Math.PI)
  }
  const measure = () => setSeen(Math.random() < p1(state) ? 1 : 0)

  const R = 70
  const tip = { x: 100 + R * Math.sin(th), y: 100 - R * Math.cos(th) }

  return (
    <div className="grid sm:grid-cols-[13rem_1fr] gap-5 items-start">
      <div className="space-y-2">
        <svg
          ref={svg}
          viewBox="0 0 200 200"
          className="w-full max-w-[13rem] mx-auto touch-none cursor-grab"
          onPointerDown={e => { (e.target as Element).setPointerCapture?.(e.pointerId); fromPointer(e) }}
          onPointerMove={e => { if (e.buttons) fromPointer(e) }}
          role="img"
          aria-label={`Dial at ${deg} degrees`}
        >
          <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(var(--gray-300))" strokeWidth="2" />
          <line x1="100" y1="22" x2="100" y2="178" stroke="rgb(var(--gray-200))" strokeDasharray="3 4" />
          <text x="100" y="16" textAnchor="middle" fontSize="13" fill="rgb(var(--gray-600))">|0⟩</text>
          <text x="100" y="196" textAnchor="middle" fontSize="13" fill="rgb(var(--gray-600))">|1⟩</text>
          <line x1="100" y1="100" x2={tip.x} y2={tip.y} stroke="rgb(var(--brand-600))" strokeWidth="4" strokeLinecap="round" />
          <circle cx={tip.x} cy={tip.y} r="9" fill="rgb(var(--violet-500))" />
        </svg>
        <label className="block text-xs text-gray-500">
          Dial
          <input type="range" min={0} max={180} value={deg} disabled={locked} onChange={e => turn(Number(e.target.value))} className="w-full accent-cyan-600" aria-label="Dial" />
        </label>
      </div>
      <div className="space-y-4">
        <ProbBars state={shown} />
        <div className="flex flex-wrap items-center gap-2">
          {seen === null
            ? <button onClick={measure} disabled={locked} className="rounded-xl border-2 border-gray-300 px-4 min-h-11 text-sm font-medium text-gray-800 hover:border-brand-400">Measure once</button>
            : <button onClick={() => setSeen(null)} disabled={locked} className="rounded-xl border-2 border-gray-300 px-4 min-h-11 text-sm font-medium text-gray-800 hover:border-brand-400">Prepare it again</button>}
          {seen !== null && <span className="text-sm text-gray-700">You read <b>{seen}</b>. The qubit is now |{seen}⟩.</span>}
        </div>
        <Shots p1={p1(state)} disabled={locked} onRun={() => { setSeen(null); onAnswer({ ready: true, correct: inRange(p1(state)) }) }} />
        {locked && <p className="text-sm text-gray-600">Your dial gave P(1) = {Math.round(p1(state) * 100)}%.</p>}
      </div>
    </div>
  )
}
