// The site's quantum motif: a Bloch sphere, the standard picture of one
// qubit's state. The logo is a still one; the hero's state vector precesses
// slowly around the vertical axis (and holds still for reduced motion).
import { useEffect, useId, useRef, useState } from 'react'
import { useReducedMotion } from '../lib/theme'

const TILT = 0.32 // sine of the viewing elevation: how open the equator ellipse looks

function Gradient({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#22d3ee" />
        <stop offset="1" stopColor="#a78bfa" />
      </linearGradient>
    </defs>
  )
}

/** Small still Bloch sphere for the header and favicon. */
export function QuantumMark({ className = 'w-7 h-7' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <Gradient id={id} />
      <circle cx="16" cy="16" r="13" fill="none" stroke={`url(#${id})`} strokeWidth="1.8" />
      <ellipse cx="16" cy="16" rx="13" ry="4.2" fill="none" stroke={`url(#${id})`} strokeWidth="1.2" opacity="0.7" />
      <line x1="16" y1="16" x2="23.5" y2="7.5" stroke={`url(#${id})`} strokeWidth="2" strokeLinecap="round" />
      <circle cx="23.5" cy="7.5" r="2.4" fill="#a78bfa" />
    </svg>
  )
}

/** Projected point on the sphere for polar angle theta and azimuth phi, radius r. */
function project(theta: number, phi: number, r: number) {
  const x = Math.sin(theta) * Math.cos(phi)
  const y = Math.sin(theta) * Math.sin(phi) // toward the viewer when positive
  const z = Math.cos(theta)
  const cosE = Math.sqrt(1 - TILT * TILT)
  return { x: x * r, y: -z * cosE * r + y * TILT * r, front: y >= 0 }
}

/** Larger Bloch sphere with a precessing state vector, for the home page. */
export function BlochSphere({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  const reduced = useReducedMotion()
  const [phi, setPhi] = useState(0.9)
  const visible = useRef(true)
  const box = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!box.current || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000
      last = now
      if (visible.current) setPhi(p => (p + dt * 0.55) % (Math.PI * 2))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  const R = 80
  const theta = 0.95
  const tip = project(theta, phi, R)
  const cosE = Math.sqrt(1 - TILT * TILT)
  const latY = -Math.cos(theta) * cosE * R
  const latRx = Math.sin(theta) * R
  const latRy = latRx * TILT

  return (
    <svg ref={box} viewBox="-110 -110 220 220" className={className} role="img"
         aria-label="A Bloch sphere: one qubit's state drawn as an arrow on a sphere, slowly precessing">
      <Gradient id={id} />
      <radialGradient id={`${id}g`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#22d3ee" stopOpacity="0.16" />
        <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.04" />
      </radialGradient>
      <circle r={R} fill={`url(#${id}g)`} />
      <g className="text-gray-300" fill="none" stroke="currentColor" strokeWidth="1">
        <circle r={R} strokeWidth="1.4" />
        <ellipse rx={R} ry={R * TILT} />
        <ellipse rx={R * TILT} ry={R} strokeDasharray="2 4" opacity="0.7" />
        <line x1="0" y1={-R - 12} x2="0" y2={R + 12} strokeDasharray="3 3" />
      </g>
      {/* the circle the vector traces */}
      <ellipse cy={latY} rx={latRx} ry={latRy} fill="none" stroke={`url(#${id})`} strokeWidth="1.2" strokeDasharray="3 4" opacity="0.8" />
      <line x1="0" y1="0" x2={tip.x} y2={tip.y} stroke={`url(#${id})`} strokeWidth="2.6" strokeLinecap="round" opacity={tip.front ? 1 : 0.55} />
      <circle cx={tip.x} cy={tip.y} r={tip.front ? 6 : 4.5} fill="#a78bfa" opacity={tip.front ? 1 : 0.6} />
      <circle r="2.2" className="fill-gray-500" />
      <text x="8" y={-R - 2} fontSize="13" className="fill-gray-500" fontFamily="ui-monospace, monospace">|0⟩</text>
      <text x="8" y={R + 12} fontSize="13" className="fill-gray-500" fontFamily="ui-monospace, monospace">|1⟩</text>
    </svg>
  )
}
