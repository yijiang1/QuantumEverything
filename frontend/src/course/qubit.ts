// One-qubit simulator for the lessons. Amplitudes stay real while the course uses only X, H
// and Z; later units will need complex amplitudes and more qubits.
import type { GateName } from './types'

export type State = [number, number] // amplitudes of |0⟩ and |1⟩

const R = Math.SQRT1_2
export const GATES: Record<GateName, (s: State) => State> = {
  X: ([a, b]) => [b, a],
  Z: ([a, b]) => [a, -b],
  H: ([a, b]) => [R * (a + b), R * (a - b)],
}

export function run(gates: GateName[], start: State = [1, 0]): State[] {
  const states: State[] = [start]
  for (const g of gates) states.push(GATES[g](states[states.length - 1]))
  return states
}

export const p1 = (s: State) => s[1] * s[1]

/** Draw `n` measurement results, each 1 with probability p. */
export function shots(p: number, n: number) {
  let ones = 0
  for (let i = 0; i < n; i++) if (Math.random() < p) ones++
  return { zeros: n - ones, ones }
}

function num(x: number) {
  if (Math.abs(x) < 1e-9) return '0'
  if (Math.abs(Math.abs(x) - R) < 1e-9) return x < 0 ? '−1/√2' : '1/√2'
  if (Math.abs(Math.abs(x) - 1) < 1e-9) return x < 0 ? '−1' : '1'
  return (x < 0 ? '−' : '') + Math.abs(x).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

/** The state in ket notation, e.g. "(|0⟩ − |1⟩)/√2" or "0.6|0⟩ + 0.8|1⟩". */
export function ket([a, b]: State): string {
  if (Math.abs(b) < 1e-9) return a < 0 ? '−|0⟩' : '|0⟩'
  if (Math.abs(a) < 1e-9) return b < 0 ? '−|1⟩' : '|1⟩'
  if (Math.abs(Math.abs(a) - R) < 1e-9 && Math.abs(Math.abs(b) - R) < 1e-9) {
    const lead = a < 0 ? '−' : ''
    const sign = (a < 0) !== (b < 0) ? '−' : '+'
    return `${lead}(|0⟩ ${sign} |1⟩)/√2`
  }
  const sign = b < 0 ? '−' : '+'
  return `${num(a)}|0⟩ ${sign} ${num(Math.abs(b))}|1⟩`
}
