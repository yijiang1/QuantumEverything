// Simple, friendly pictures for the picture-book lessons. Each is drawn on a 240 x 160 grid with
// the site's colour scale, so it follows the light and dark themes.
import type { ReactNode } from 'react'
import type { ArtName } from './types'

const wave = (y: number, amp: number, phase = 0, x0 = 20, x1 = 220) => {
  const pts: string[] = []
  for (let x = x0; x <= x1; x += 4) pts.push(`${x},${(y - amp * Math.sin(((x - x0) / 40) * Math.PI + phase)).toFixed(1)}`)
  return pts.join(' ')
}

function Coin({ x, y, r = 34, label, tone = 'amber' }: { x: number; y: number; r?: number; label: string; tone?: 'amber' | 'cyan' }) {
  const fill = tone === 'amber' ? 'fill-amber-300 stroke-amber-600' : 'fill-cyan-200 stroke-cyan-600'
  return (
    <g>
      <circle cx={x} cy={y} r={r} className={fill} strokeWidth={4} />
      <circle cx={x} cy={y} r={r - 8} className={tone === 'amber' ? 'fill-none stroke-amber-500' : 'fill-none stroke-cyan-500'} strokeWidth={2} strokeDasharray="4 4" />
      <text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r * 1.05} fontWeight={800} className={tone === 'amber' ? 'fill-amber-700' : 'fill-cyan-700'}>{label}</text>
    </g>
  )
}

function SpinCoin({ x, y, lean = 0 }: { x: number; y: number; lean?: number }) {
  return (
    <g>
      <path d={`M ${x - 52} ${y - 26} q -12 26 0 52`} className="fill-none stroke-gray-300" strokeWidth={4} strokeLinecap="round" />
      <path d={`M ${x + 52} ${y - 26} q 12 26 0 52`} className="fill-none stroke-gray-300" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={x} cy={y} rx={30} ry={40} className="fill-amber-200 stroke-amber-300" strokeWidth={3} opacity={0.5} transform={`rotate(${-18 + lean} ${x} ${y})`} />
      <ellipse cx={x} cy={y} rx={12 + Math.abs(lean) / 2} ry={40} className="fill-amber-300 stroke-amber-600" strokeWidth={4} transform={`rotate(${lean} ${x} ${y})`} />
      {lean !== 0 && <text x={x + lean / 6} y={y + 9} textAnchor="middle" fontSize={24} fontWeight={800} className="fill-amber-700">0</text>}
      <path d={`M ${x - 28} ${y + 52} h 56`} className="stroke-gray-300" strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

function TwinsLanded({ label }: { label: string }) {
  return (
    <g>
      <path d="M 78 50 C 100 14, 140 14, 162 50" className="fill-none stroke-violet-400" strokeWidth={4} strokeDasharray="7 6" />
      <Coin x={60} y={92} r={40} label={label} />
      <Coin x={180} y={92} r={40} label={label} />
    </g>
  )
}

const ART: Record<ArtName, () => ReactNode> = {
  ball: () => (
    <g>
      <ellipse cx={120} cy={140} rx={56} ry={9} className="fill-gray-200" />
      <circle cx={120} cy={80} r={56} className="fill-orange-400 stroke-orange-800" strokeWidth={4} />
      <path d="M 66 70 q 54 30 108 0" className="fill-none stroke-orange-800" strokeWidth={4} />
      <path d="M 92 30 q 30 50 0 100" className="fill-none stroke-orange-800" strokeWidth={4} />
      <path d="M 148 30 q -30 50 0 100" className="fill-none stroke-orange-800" strokeWidth={4} />
      <circle cx={98} cy={58} r={9} className="fill-orange-200" opacity={0.8} />
    </g>
  ),
  sand: () => (
    <g>
      <path d="M 30 140 q 90 -70 180 0 z" className="fill-amber-200 stroke-amber-400" strokeWidth={3} />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={56 + ((i * 37) % 130)} cy={118 + ((i * 17) % 20) - (i % 3) * 6} r={3} className="fill-amber-500" />)}
      <circle cx={170} cy={62} r={34} className="fill-surface stroke-gray-500" strokeWidth={6} />
      <circle cx={170} cy={62} r={8} className="fill-amber-500" />
      <path d="M 145 87 l -26 26" className="stroke-gray-500" strokeWidth={9} strokeLinecap="round" />
    </g>
  ),
  atoms: () => (
    <g>
      <circle cx={120} cy={80} r={68} className="fill-violet-50 stroke-gray-500" strokeWidth={6} />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => {
        const x = 78 + c * 21 + (r % 2) * 10, y = 38 + r * 21
        return (x - 120) ** 2 + (y - 80) ** 2 < 58 ** 2 ? <circle key={`${r}-${c}`} cx={x} cy={y} r={9} className="fill-violet-400 stroke-violet-600" strokeWidth={2} /> : null
      }))}
      <path d="M 170 130 l 24 22" className="stroke-gray-500" strokeWidth={10} strokeLinecap="round" />
    </g>
  ),
  atom: () => (
    <g>
      <circle cx={120} cy={80} r={66} className="fill-violet-100" opacity={0.7} />
      <circle cx={120} cy={80} r={46} className="fill-violet-200" opacity={0.7} />
      <circle cx={120} cy={80} r={28} className="fill-violet-300" opacity={0.6} />
      <circle cx={114} cy={76} r={7} className="fill-rose-400 stroke-rose-600" strokeWidth={2} />
      <circle cx={126} cy={76} r={7} className="fill-cyan-400 stroke-cyan-600" strokeWidth={2} />
      <circle cx={120} cy={86} r={7} className="fill-rose-400 stroke-rose-600" strokeWidth={2} />
      {[[70, 50], [172, 104], [150, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} className="fill-violet-600" opacity={0.6 - i * 0.15} />)}
    </g>
  ),
  hair: () => (
    <g>
      <path d="M 10 120 C 70 40, 170 140, 230 50" className="fill-none stroke-amber-800" strokeWidth={16} strokeLinecap="round" />
      {Array.from({ length: 30 }, (_, i) => {
        const t = i / 29, x = 10 + t * 220
        const y = (1 - t) ** 3 * 120 + 3 * (1 - t) ** 2 * t * 40 + 3 * (1 - t) * t * t * 140 + t ** 3 * 50
        return <circle key={i} cx={x} cy={y} r={2.2} className="fill-violet-300" />
      })}
    </g>
  ),
  'coin-heads': () => <Coin x={120} y={78} r={52} label="0" />,
  'coin-tails': () => <Coin x={120} y={78} r={52} label="1" />,
  'coin-spin': () => <SpinCoin x={120} y={74} />,
  'coin-lean': () => <SpinCoin x={120} y={74} lean={-30} />,
  peek: () => (
    <g>
      <path d="M 22 70 q 48 -50 96 0 q -48 50 -96 0 z" className="fill-surface stroke-gray-700" strokeWidth={5} />
      <circle cx={70} cy={70} r={15} className="fill-cyan-500" />
      <circle cx={74} cy={66} r={5} className="fill-white" />
      {[[134, 56, 150, 48], [136, 70, 154, 70], [134, 84, 150, 92]].map(([a, b, c, d], i) => <path key={i} d={`M ${a} ${b} L ${c} ${d}`} className="stroke-amber-500" strokeWidth={4} strokeLinecap="round" />)}
      <Coin x={190} y={72} r={32} label="0" />
    </g>
  ),
  ripples: () => (
    <g>
      <rect x={10} y={20} width={220} height={124} rx={24} className="fill-cyan-50" />
      {[14, 30, 46, 62].map(r => <circle key={`a${r}`} cx={80} cy={82} r={r} className="fill-none stroke-cyan-400" strokeWidth={3} opacity={1 - r / 80} />)}
      {[14, 30, 46, 62].map(r => <circle key={`b${r}`} cx={160} cy={82} r={r} className="fill-none stroke-cyan-500" strokeWidth={3} opacity={1 - r / 80} />)}
      <circle cx={80} cy={82} r={5} className="fill-cyan-600" />
      <circle cx={160} cy={82} r={5} className="fill-cyan-600" />
    </g>
  ),
  'waves-add': () => (
    <g>
      <polyline points={wave(30, 12)} className="fill-none stroke-cyan-500" strokeWidth={4} strokeLinejoin="round" />
      <polyline points={wave(62, 12)} className="fill-none stroke-cyan-500" strokeWidth={4} strokeLinejoin="round" />
      <path d="M 113 86 h 14 M 113 93 h 14" className="stroke-gray-400" strokeWidth={3} strokeLinecap="round" />
      <polyline points={wave(124, 24)} className="fill-none stroke-cyan-700" strokeWidth={6} strokeLinejoin="round" />
    </g>
  ),
  'waves-cancel': () => (
    <g>
      <polyline points={wave(30, 12)} className="fill-none stroke-cyan-500" strokeWidth={4} strokeLinejoin="round" />
      <polyline points={wave(62, 12, Math.PI)} className="fill-none stroke-rose-400" strokeWidth={4} strokeLinejoin="round" />
      <path d="M 113 86 h 14 M 113 93 h 14" className="stroke-gray-400" strokeWidth={3} strokeLinecap="round" />
      <path d="M 20 124 H 220" className="stroke-gray-500" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  twins: () => (
    <g>
      <path d="M 78 60 C 100 20, 140 20, 162 60" className="fill-none stroke-violet-400" strokeWidth={4} strokeDasharray="7 6" />
      <SpinCoin x={60} y={88} />
      <SpinCoin x={180} y={88} />
      {[[120, 26], [104, 18], [136, 18]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 2.5 : 4} className="fill-violet-500" />)}
    </g>
  ),
  'twins-0': () => <TwinsLanded label="0" />,
  'twins-1': () => <TwinsLanded label="1" />,
  'far-apart': () => (
    <g>
      <circle cx={44} cy={118} r={34} className="fill-cyan-300 stroke-cyan-600" strokeWidth={3} />
      <path d="M 24 106 q 10 -14 24 -6 q 8 10 -4 18 q -12 6 -20 -12 z M 50 130 q 12 -8 20 2 q -4 12 -16 8 z" className="fill-emerald-400" />
      <circle cx={202} cy={124} r={22} className="fill-gray-200 stroke-gray-400" strokeWidth={3} />
      <circle cx={196} cy={118} r={4} className="fill-gray-300" />
      <path d="M 52 58 C 100 -6, 150 -6, 196 66" className="fill-none stroke-violet-400" strokeWidth={4} strokeDasharray="7 6" />
      <Coin x={44} y={62} r={20} label="1" />
      <Coin x={202} y={78} r={20} label="1" />
      {[[130, 70], [150, 40], [96, 96], [228, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} className="fill-amber-400" />)}
    </g>
  ),
  chip: () => (
    <g>
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} className="stroke-gray-400" strokeWidth={5} strokeLinecap="round">
          <path d={`M ${80 + i * 20} 22 v -12`} /><path d={`M ${80 + i * 20} 138 v 12`} />
          <path d={`M 62 ${40 + i * 20} h -12`} /><path d={`M 178 ${40 + i * 20} h 12`} />
        </g>
      ))}
      <rect x={62} y={22} width={116} height={116} rx={14} className="fill-gray-700 stroke-gray-500" strokeWidth={3} />
      {[[96, 62], [144, 62], [96, 108], [144, 108]].map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y} r={13} className="fill-violet-300" opacity={0.5} /><circle cx={x} cy={y} r={7} className="fill-violet-200" /></g>
      ))}
      <path d="M 96 62 H 144 M 96 108 H 144 M 96 62 V 108 M 144 62 V 108" className="stroke-violet-300" strokeWidth={2} strokeDasharray="4 4" />
    </g>
  ),
  book: () => (
    <g>
      <path d="M 120 40 C 96 26, 50 26, 26 34 V 136 C 50 128, 96 128, 120 142 Z" className="fill-amber-50 stroke-amber-600" strokeWidth={4} strokeLinejoin="round" />
      <path d="M 120 40 C 144 26, 190 26, 214 34 V 136 C 190 128, 144 128, 120 142 Z" className="fill-amber-50 stroke-amber-600" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={72} cy={80} r={16} className="fill-amber-300 stroke-amber-600" strokeWidth={3} />
      <circle cx={168} cy={74} r={14} className="fill-violet-300" />
      <circle cx={168} cy={74} r={5} className="fill-rose-400" />
      <polyline points={wave(110, 6, 0, 140, 196)} className="fill-none stroke-cyan-500" strokeWidth={3} />
      {[[60, 18], [120, 10], [180, 18]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 4 8 l 8 2 l -8 2 l -4 8 l -4 -8 l -8 -2 l 8 -2 z`} className="fill-amber-400" />)}
    </g>
  ),
}

/** A picture by name, sized to fill its box. `label` is read out by screen readers. */
export function Art({ name, label, className = '' }: { name: ArtName; label?: string; className?: string }) {
  return (
    <svg viewBox="0 0 240 160" className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {ART[name]()}
    </svg>
  )
}
