// Toys for the picture-book lessons: things to tap and slide, not graded. Each reports how many
// times the learner has played, so the lesson can open Continue once they've had a go.
import { useState } from 'react'
import { Art } from './art'
import type { ArtName, Play } from './types'

const big = 'rounded-2xl font-bold px-6 min-h-12 text-lg'
const primary = `${big} bg-brand-solid hover:bg-brand-solid-hover text-on-brand`
const quiet = `${big} border-2 border-gray-300 text-gray-800 hover:bg-gray-50`

function Tally({ counts }: { counts: [number, number] }) {
  return (
    <p className="text-center text-gray-700" aria-live="polite">
      <span className="font-bold text-amber-700">0</span> came up <span className="font-bold tabular-nums">{counts[0]}</span> {counts[0] === 1 ? 'time' : 'times'},{' '}
      <span className="font-bold text-amber-700">1</span> came up <span className="font-bold tabular-nums">{counts[1]}</span> {counts[1] === 1 ? 'time' : 'times'}
    </p>
  )
}

/** A coin that spins until you look. `p0` is the chance it lands on 0. */
function CoinToy({ p0 = 0.5, onPlay }: { p0?: number; onPlay: (n: number) => void }) {
  const [face, setFace] = useState<0 | 1 | null>(null)
  const [again, setAgain] = useState(false)
  const [counts, setCounts] = useState<[number, number]>([0, 0])
  const look = () => {
    const f = Math.random() < p0 ? 0 : 1
    const c: [number, number] = [counts[0] + (f === 0 ? 1 : 0), counts[1] + (f === 1 ? 1 : 0)]
    setFace(f); setAgain(false); setCounts(c); onPlay(c[0] + c[1])
  }
  const art: ArtName = face === null ? (p0 === 0.5 ? 'coin-spin' : 'coin-lean') : face === 0 ? 'coin-heads' : 'coin-tails'
  return (
    <div className="space-y-4">
      <Art name={art} label={face === null ? 'A spinning coin' : `The coin landed on ${face}`} className={`w-full max-w-xs mx-auto h-44 ${face === null ? 'animate-pulse' : ''}`} />
      <p className="text-center text-xl font-bold text-gray-900 min-h-7" aria-live="polite">
        {face === null ? 'Spinning…' : again ? `Still ${face}!` : `It landed on ${face}!`}
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {face === null
          ? <button onClick={look} className={primary}>Look!</button>
          : <>
              <button onClick={() => setAgain(true)} className={quiet}>Look again</button>
              <button onClick={() => setFace(null)} className={primary}>Spin it again</button>
            </>}
      </div>
      {counts[0] + counts[1] > 0 && <Tally counts={counts} />}
    </div>
  )
}

const ZOOM: { art: ArtName; caption: string }[] = [
  { art: 'ball', caption: 'A ball.' },
  { art: 'sand', caption: 'Zoom in: it’s made of tiny grains.' },
  { art: 'atoms', caption: 'Zoom in more: atoms, packed together.' },
  { art: 'atom', caption: 'One atom: a fuzzy cloud around a tiny centre.' },
]

function ZoomToy({ onPlay }: { onPlay: (n: number) => void }) {
  const [level, setLevel] = useState(0)
  const [deepest, setDeepest] = useState(0)
  const go = (n: number) => { setLevel(n); const d = Math.max(deepest, n); setDeepest(d); onPlay(d) }
  const z = ZOOM[level]
  return (
    <div className="space-y-4">
      <Art name={z.art} label={z.caption} className="w-full max-w-xs mx-auto h-44" />
      <p className="text-center text-xl font-bold text-gray-900" aria-live="polite">{z.caption}</p>
      <div className="flex gap-2 justify-center">
        <button onClick={() => go(level - 1)} disabled={level === 0} className={`${quiet} disabled:opacity-40`}>Zoom out</button>
        <button onClick={() => go(level + 1)} disabled={level === ZOOM.length - 1} className={`${primary} disabled:opacity-40`}>Zoom in</button>
      </div>
    </div>
  )
}

/** Two waves and what they make together. Slide the second wave to make a big wave or a flat line. */
function WavesToy({ onPlay }: { onPlay: (n: number) => void }) {
  const [shift, setShift] = useState(0.25)
  const [found, setFound] = useState({ big: false, flat: false })
  const amp = Math.abs(Math.cos(shift * Math.PI)) // size of the sum, from 0 (flat) to 1 (twice as big)
  const isBig = amp > 0.95, isFlat = amp < 0.08
  const pts = (y: number, a: number, ph: number) =>
    Array.from({ length: 51 }, (_, i) => { const x = 20 + i * 4; return `${x},${(y - a * Math.sin(((x - 20) / 40) * Math.PI + ph)).toFixed(1)}` }).join(' ')
  const sum = Array.from({ length: 51 }, (_, i) => {
    const x = 20 + i * 4, t = ((x - 20) / 40) * Math.PI
    return `${x},${(128 - 12 * (Math.sin(t) + Math.sin(t + shift * 2 * Math.PI))).toFixed(1)}`
  }).join(' ')
  const move = (v: number) => {
    setShift(v)
    const a = Math.abs(Math.cos(v * Math.PI))
    const f = { big: found.big || a > 0.95, flat: found.flat || a < 0.08 }
    setFound(f); onPlay((f.big ? 1 : 0) + (f.flat ? 1 : 0))
  }
  return (
    <div className="space-y-4">
      <svg viewBox="0 0 240 160" className="w-full max-w-sm mx-auto h-48" role="img" aria-label={isFlat ? 'The waves cancel to a flat line' : isBig ? 'The waves add up to a big wave' : 'Two waves and the wave they make together'}>
        <polyline points={pts(28, 12, 0)} className="fill-none stroke-cyan-500" strokeWidth={4} strokeLinejoin="round" />
        <polyline points={pts(64, 12, shift * 2 * Math.PI)} className="fill-none stroke-rose-400" strokeWidth={4} strokeLinejoin="round" />
        <path d="M 120 84 v 10 M 114 89 h 12" className="stroke-gray-400" strokeWidth={3} />
        <polyline points={sum} className={`fill-none ${isFlat ? 'stroke-gray-500' : 'stroke-violet-600'}`} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <label className="block max-w-sm mx-auto">
        <span className="sr-only">Slide the pink wave</span>
        <input type="range" min={0} max={1} step={0.01} value={shift} onChange={e => move(Number(e.target.value))} className="w-full accent-rose-500" />
      </label>
      <p className="text-center text-xl font-bold text-gray-900 min-h-7" aria-live="polite">
        {isFlat ? 'Flat! A bump meets a dip and they cancel.' : isBig ? 'Big wave! The bumps line up.' : 'Slide the pink wave.'}
      </p>
      <p className="text-center text-sm text-gray-500">{found.big ? '✓' : '○'} Make a big wave · {found.flat ? '✓' : '○'} Make it flat</p>
    </div>
  )
}

/** Two linked coins: each lands on 0 or 1 at random, but they always match. */
function TwinsToy({ onPlay }: { onPlay: (n: number) => void }) {
  const [face, setFace] = useState<0 | 1 | null>(null)
  const [looks, setLooks] = useState(0)
  const [counts, setCounts] = useState<[number, number]>([0, 0])
  const look = () => {
    const f = Math.random() < 0.5 ? 0 : 1
    setFace(f); setLooks(looks + 1); setCounts([counts[0] + (f === 0 ? 1 : 0), counts[1] + (f === 1 ? 1 : 0)]); onPlay(looks + 1)
  }
  return (
    <div className="space-y-4">
      {face === null
        ? <Art name="twins" label="Two linked coins, both spinning" className="w-full max-w-sm mx-auto h-44" />
        : <Art name={face === 0 ? 'twins-0' : 'twins-1'} label={`Both coins landed on ${face}`} className="w-full max-w-sm mx-auto h-44" />}
      <p className="text-center text-xl font-bold text-gray-900 min-h-7" aria-live="polite">
        {face === null ? 'Both spinning…' : `Left: ${face}. Right: ${face}. They match!`}
      </p>
      <div className="flex justify-center">
        {face === null
          ? <button onClick={look} className={primary}>Look at both</button>
          : <button onClick={() => setFace(null)} className={primary}>Spin them again</button>}
      </div>
      {looks > 0 && <p className="text-center text-gray-700">Matched <span className="font-bold tabular-nums">{looks}</span> out of <span className="font-bold tabular-nums">{looks}</span> times. 0 both: {counts[0]}, 1 both: {counts[1]}.</p>}
    </div>
  )
}

export function Toy({ play, onPlay }: { play: Play; onPlay: (n: number) => void }) {
  switch (play.toy) {
    case 'zoom': return <ZoomToy onPlay={onPlay} />
    case 'coin': return <CoinToy onPlay={onPlay} />
    case 'lean-coin': return <CoinToy p0={0.75} onPlay={onPlay} />
    case 'waves': return <WavesToy onPlay={onPlay} />
    case 'twins': return <TwinsToy onPlay={onPlay} />
  }
}
