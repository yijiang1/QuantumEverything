import type { Lesson } from '../types'

// Picture book, lesson 2. A coin lying flat is a bit; a spinning coin is a picture of a qubit.
// We say plainly that it is only a picture, so the analogy doesn't harden into a misconception.
export const lesson: Lesson = {
  id: 'pb-l2',
  title: 'Spinning coins',
  buildsOn: ['pb-l1'],
  teaches: ['qubit'],
  steps: [
    {
      kind: 'teach', art: 'coin-heads',
      title: 'Meet a coin',
      lines: ['When it lies flat, it shows one face.', 'Let’s call this face 0.'],
    },
    {
      kind: 'teach', art: 'coin-tails',
      title: 'Flip it over',
      lines: ['Now it shows 1.', 'A bit in an ordinary computer is like this coin: it is always 0 or 1.'],
    },
    {
      kind: 'choice', id: 'which-one', concepts: ['qubit'],
      prompt: 'Which coin shows the bit 1?',
      options: ['Coin A', 'Coin B'],
      optionArt: ['coin-heads', 'coin-tails'],
      answer: 1,
      explain: 'The second coin shows 1. A bit is always one face or the other.',
    },
    {
      kind: 'teach', art: 'coin-spin',
      title: 'Now spin it!',
      lines: ['While it spins, it isn’t showing 0 or 1. It’s a bit of both.', 'A qubit is like this spinning coin. “A bit of both” has a name: superposition.'],
    },
    {
      kind: 'play', toy: 'coin', goal: 4,
      title: 'Spin and look',
      lines: ['Spin the coin, then look to see how it landed. Try it a few times.'],
      done: 'Sometimes 0, sometimes 1. You can’t tell which until you look.',
    },
    {
      kind: 'choice', id: 'spin-lands', concepts: ['qubit'],
      prompt: 'A coin is spinning. When you look, what will you see?',
      options: ['0 or 1, and you can’t know which yet', 'Both faces at once', 'Half a coin'],
      answer: 0,
      explain: 'You always see one face. The spin only decides how likely each face is.',
    },
    {
      kind: 'choice', id: 'like-qubit', concepts: ['qubit'],
      prompt: 'Which one is most like a qubit?',
      options: ['Lying on 0', 'Spinning', 'Lying on 1'],
      optionArt: ['coin-heads', 'coin-spin', 'coin-tails'],
      answer: 1,
      explain: 'The spinning coin. A qubit can be a bit of both until you look.',
    },
    {
      kind: 'match', id: 'match-coins', concepts: ['qubit'],
      prompt: 'Match each coin to what it stands for.',
      pairs: [
        ['Coin lying on 0', 'A bit set to 0'],
        ['Coin lying on 1', 'A bit set to 1'],
        ['Spinning coin', 'A qubit in a superposition'],
      ],
      explain: 'A flat coin is an ordinary bit. A spinning coin is our picture of a qubit.',
    },
    {
      kind: 'teach', art: 'book',
      title: 'Just a picture',
      lines: ['A real qubit isn’t a coin. It can be an atom, a tiny loop of wire or a speck of light.', 'But the spinning coin is a good picture to start with.'],
    },
    {
      kind: 'choice', id: 'always-bit', concepts: ['qubit'],
      prompt: 'True or false: when you look at a qubit, you always see a 0 or a 1.',
      options: ['True', 'False'],
      answer: 0,
      explain: 'True. However it spins, looking always gives one plain 0 or 1.',
    },
  ],
}
