import type { Lesson } from '../types'

// Unit 1, lesson 2. Every new idea here is practised together with lesson 1's ideas
// (kets, squaring amplitudes, collapse, shots), the way a language course keeps reusing
// earlier words in new sentences. Items marked `recall` bring an earlier idea back directly.
export const lesson: Lesson = {
  id: 'u1-l2',
  title: 'Your first gates: X and H',
  buildsOn: ['u1-l1'],
  teaches: ['circuit', 'x-gate', 'h-gate', 'interference'],
  steps: [
    {
      kind: 'fill', id: 'warmup-p1', concepts: ['amplitude'], recall: 'From lesson 1',
      prompt: 'Warm-up: a qubit is in (√3/2)|0⟩ + (1/2)|1⟩. What is the chance of measuring 1?',
      before: 'P(1) =', after: '%',
      accept: [25, 0.25], tolerance: 0.6,
      hint: 'Square the amplitude in front of |1⟩.',
      explain: '(1/2)² = 1/4, so 25%. It’s the coin-lab state with the two amplitudes swapped, and in a moment you’ll meet a gate that swaps them.',
    },
    {
      kind: 'teach',
      title: 'Circuits and the X gate',
      lines: [
        'A gate changes a qubit’s state before you measure it. In a circuit diagram the qubit is a line, time runs left to right, and each box is a gate.',
        'The X gate swaps the amplitudes of |0⟩ and |1⟩. It turns |0⟩ into |1⟩ and |1⟩ into |0⟩, like NOT for ordinary bits.',
        '= X(α|0⟩ + β|1⟩) = β|0⟩ + α|1⟩',
      ],
    },
    {
      kind: 'choice', id: 'x-on-1', concepts: ['x-gate', 'ket'],
      prompt: 'What does X do to |1⟩?',
      options: ['Turns it into |0⟩', 'Leaves it as |1⟩', 'Turns it into (|0⟩ + |1⟩)/√2', 'Measures it'],
      answer: 0,
      explain: 'X swaps the two amplitudes, so |1⟩ becomes |0⟩. A gate never measures: it changes the state and the qubit stays quantum.',
    },
    {
      kind: 'circuit', id: 'make-one', concepts: ['x-gate', 'circuit', 'amplitude'],
      prompt: 'The qubit starts in |0⟩. Build a circuit that reads 1 every time.',
      palette: ['X', 'H'], slots: 2, targetP1: 1,
      explain: 'One X turns |0⟩ into |1⟩, which reads 1 with probability 1² = 1.',
    },
    {
      kind: 'teach',
      title: 'The H gate',
      lines: [
        'The Hadamard gate, H, makes an even superposition:',
        '= H|0⟩ = (|0⟩ + |1⟩)/√2      H|1⟩ = (|0⟩ − |1⟩)/√2',
        'The minus sign is new: an amplitude can be negative. You still square it to get a probability, so both states give 0 or 1 half and half.',
      ],
    },
    {
      kind: 'fill', id: 'minus-p1', concepts: ['h-gate', 'amplitude'], recall: 'Squaring from lesson 1',
      prompt: 'H turns |1⟩ into (|0⟩ − |1⟩)/√2. What is the chance of measuring 1?',
      before: 'P(1) =', after: '%',
      accept: [50, 0.5], tolerance: 0.6,
      explain: 'The amplitude is −1/√2, and (−1/√2)² = 1/2. The sign doesn’t change the odds of a measurement, though it will matter in a moment.',
    },
    {
      kind: 'circuit', id: 'fair-coin', concepts: ['h-gate', 'circuit', 'shots'], recall: 'Shots from lesson 1',
      prompt: 'Build a fair quantum coin from |0⟩, then run 100 shots to see it.',
      palette: ['X', 'H'], slots: 2, targetP1: 0.5, needShots: true,
      explain: 'One H gives (|0⟩ + |1⟩)/√2. The shots come out near 50 and 50 but rarely exactly, because each shot is random.',
    },
    {
      kind: 'choice', id: 'hh-predict', concepts: ['interference', 'h-gate'],
      prompt: 'Predict first: you apply H to |0⟩, then H again, then measure. What do you get?',
      options: ['0 every time', '0 or 1, half and half', '1 every time'],
      answer: 0,
      explain: 'The second H sends both parts of the superposition back toward |0⟩. The two routes to |1⟩ carry amplitudes +1/2 and −1/2 and cancel. That cancelling is interference.',
    },
    {
      kind: 'circuit', id: 'order-matters', concepts: ['interference', 'x-gate', 'h-gate'],
      prompt: 'Use two H gates and one X, in some order, so the qubit reads 1 every time. Watch the state after each gate.',
      palette: ['X', 'H'], slots: 3, targetP1: 1, uses: { H: 2, X: 1 },
      explain: 'X then H then H works, and so does H, H, X: the two H gates cancel. But H, X, H gives |0⟩: X swaps two equal amplitudes, which changes nothing, so the two H gates still cancel.',
    },
    {
      kind: 'match', id: 'match-circuits', concepts: ['x-gate', 'h-gate', 'ket'],
      prompt: 'Each circuit starts from |0⟩. Match it to the state it ends in.',
      pairs: [
        ['X', '|1⟩'],
        ['H', '(|0⟩ + |1⟩)/√2'],
        ['X, then H', '(|0⟩ − |1⟩)/√2'],
        ['H, then H', '|0⟩'],
      ],
      explain: 'X then H is H acting on |1⟩, which gives the minus sign. Two H gates in a row undo each other.',
    },
    {
      kind: 'choice', id: 'measure-between', concepts: ['collapse', 'interference'], recall: 'Collapse from lesson 1',
      prompt: 'You apply H to |0⟩ and measure: you get 0. Then you apply H again and measure. What can you get now?',
      options: ['0 or 1, half and half', '0 every time, since two H gates cancel', '1 every time'],
      answer: 0,
      explain: 'The measurement in the middle left the qubit in |0⟩, so the second H starts over and gives 50/50. Measuring destroyed the superposition that the second H needed for interference.',
    },
    {
      kind: 'order', id: 'order-coin', concepts: ['circuit', 'shots'], recall: 'Shots from lesson 1',
      prompt: 'Put the steps of a fair-coin experiment in order. One card doesn’t belong.',
      steps: ['Start the qubit in |0⟩', 'Apply H', 'Measure', 'Repeat with a fresh qubit 100 times'],
      distractors: ['Apply H again before measuring'],
      explain: 'A second H before measuring would undo the first, and the coin would land on 0 every time.',
    },
  ],
}
