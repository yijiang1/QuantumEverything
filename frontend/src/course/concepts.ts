import type { ConceptId } from './types'

/** Plain names for the concepts, shown in review and on the course page. */
export const CONCEPTS: Record<ConceptId, string> = {
  tiny: 'Tiny things follow quantum rules',
  qubit: 'Bits and qubits',
  ket: 'Ket notation',
  amplitude: 'Amplitudes and probabilities',
  collapse: 'Measuring changes the state',
  shots: 'Repeating runs (shots)',
  readout: 'One qubit, one bit out',
  circuit: 'Reading a circuit',
  'x-gate': 'The X gate',
  'h-gate': 'The H gate',
  interference: 'Interference',
  entanglement: 'Entanglement',
}
