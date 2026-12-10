import type { Lesson } from '../types'

// Unit 1, lesson 1. Exercises target misconceptions documented in Hu, Li and Singh,
// "Investigating and improving student understanding of the basics of quantum computing"
// (arXiv:2408.04859): one qubit giving out more than one bit, ignoring collapse after a
// first measurement, and probabilities that aren't squared amplitudes.
export const lesson: Lesson = {
  id: 'u1-l1',
  title: 'Bits, qubits and measurement',
  buildsOn: [],
  teaches: ['qubit', 'ket', 'amplitude', 'collapse', 'shots', 'readout'],
  steps: [
    {
      kind: 'teach',
      title: 'A bit and a qubit',
      lines: [
        'An ordinary bit is always either 0 or 1.',
        'A qubit has two basic states too. We write them |0⟩ and |1⟩, read “ket zero” and “ket one”. The bars and angle bracket just mark them as quantum states.',
      ],
    },
    {
      kind: 'choice', id: 'ket-zero', concepts: ['ket'],
      prompt: 'Which of these is the qubit state “zero” in ket notation?',
      options: ['|0⟩', '0', '⟨0|', '{0}'],
      answer: 0,
      explain: 'A ket has a bar on the left and an angle bracket on the right: |0⟩. The mirror image ⟨0| is a “bra”, which you’ll meet later.',
    },
    {
      kind: 'teach',
      title: 'Superposition',
      lines: [
        'A qubit can also be in a mix of both, called a superposition:',
        '= α|0⟩ + β|1⟩',
        'The numbers α and β are amplitudes. When you measure, you get 0 with probability α² and 1 with probability β². The two always add up to 1.',
        'For example, (|0⟩ + |1⟩)/√2 has α = β = 1/√2, so each result has probability 1/2.',
      ],
    },
    {
      kind: 'choice', id: 'measure-plus', concepts: ['amplitude', 'readout'],
      prompt: 'A qubit is in (|0⟩ + |1⟩)/√2. You measure it once. What do you see?',
      options: ['0 or 1, each with a 50% chance', 'Both 0 and 1 at once', 'The number 0.5', 'Always 0, because it comes first'],
      answer: 0,
      explain: 'A measurement always gives a single 0 or 1. The superposition only sets the odds: here (1/√2)² = 1/2 for each.',
    },
    {
      kind: 'fill', id: 'p1-064', concepts: ['amplitude'],
      prompt: 'A qubit is in 0.6|0⟩ + 0.8|1⟩. What is the chance of measuring 1?',
      before: 'P(1) =', after: '%',
      accept: [64, 0.64], tolerance: 0.6,
      hint: 'Square the amplitude in front of |1⟩.',
      explain: 'The amplitude of |1⟩ is 0.8, and 0.8² = 0.64, so 64%. Check: 0.6² = 0.36, and 0.36 + 0.64 = 1.',
    },
    {
      kind: 'lab', id: 'coin-75', concepts: ['amplitude', 'shots'],
      prompt: 'Quantum coin lab. Turn the dial until the qubit gives 1 about 3 times in 4, then run 100 shots to check.',
      targetP1: [0.7, 0.8],
      explain: 'You need β² ≈ 0.75, so β ≈ 0.87 and α ≈ 0.5. With 100 shots you’ll see around 75 ones, give or take a few, because each shot is random.',
    },
    {
      kind: 'match', id: 'match-states', concepts: ['ket', 'amplitude'],
      prompt: 'Match each state to what you’d see if you measured it many times.',
      pairs: [
        ['|0⟩', '0 every time'],
        ['|1⟩', '1 every time'],
        ['(|0⟩ + |1⟩)/√2', '0 or 1, half and half'],
        ['0.6|0⟩ + 0.8|1⟩', '1 about 64% of the time'],
      ],
      explain: 'A basis state always gives the same result. A superposition gives each result with probability equal to its amplitude squared.',
    },
    {
      kind: 'teach',
      title: 'Measuring changes the qubit',
      lines: [
        'After a measurement, the qubit is left in the state you saw. If you read 1, it is now |1⟩, and measuring it again gives 1.',
        'So one qubit gives you one random result. To learn the probabilities, you prepare the same state again and again and count the results. Each run is called a shot.',
      ],
    },
    {
      kind: 'choice', id: 'collapse-again', concepts: ['collapse'],
      prompt: 'You measure (|0⟩ + |1⟩)/√2 and get 1. Right away you measure the same qubit again. What do you get?',
      options: ['1, every time', '0 or 1, half and half', '0, the other result', 'Nothing: the qubit is used up'],
      answer: 0,
      explain: 'The first measurement left the qubit in |1⟩, so the second one gives 1. The 50/50 odds only apply to a freshly prepared qubit.',
    },
    {
      kind: 'fill', id: 'count-30', concepts: ['shots', 'amplitude'],
      prompt: 'A qubit gives 1 with a chance of 30%. You prepare and measure it 200 times. About how many 1s do you expect?',
      after: 'ones',
      accept: [60], tolerance: 0.5,
      hint: 'Multiply the chance by the number of shots.',
      explain: '30% of 200 is 60. A real run gives a number near 60, not exactly 60, because every shot is random.',
    },
    {
      kind: 'order', id: 'order-shots', concepts: ['shots', 'collapse'],
      prompt: 'Put the steps for estimating a qubit’s probabilities in order. One card doesn’t belong.',
      steps: ['Prepare a fresh qubit in the state', 'Measure it and note 0 or 1', 'Repeat many times', 'Divide the counts by the number of shots'],
      distractors: ['Measure the same qubit again for a second sample'],
      explain: 'Each shot needs a fresh qubit, because measuring leaves the old one in the state you saw. Re-measuring it would just repeat the first result.',
    },
    {
      kind: 'choice', id: 'one-bit-out', concepts: ['readout'],
      prompt: 'How many ordinary bits do you read out when you measure one qubit?',
      options: ['Exactly one: a 0 or a 1', 'Two: α and β', 'As many as you like, since α can be any number'],
      answer: 0,
      explain: 'The amplitudes shape the odds, but a measurement hands you just one bit. You can’t read α and β off a single qubit.',
    },
    {
      kind: 'choice', id: 'sum-to-one', concepts: ['amplitude'],
      prompt: 'True or false: for any qubit state, P(0) + P(1) = 1.',
      options: ['True', 'False'],
      answer: 0,
      explain: 'True. A measurement always gives 0 or 1, so the probabilities add up to 1. That is why α² + β² = 1 for every state.',
    },
  ],
}
