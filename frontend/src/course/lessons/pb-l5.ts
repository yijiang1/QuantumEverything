import type { Lesson } from '../types'

// Picture book, lesson 5. Entangled pairs as twin coins that always match, even far apart, and
// why that can't carry a message. Ends by handing over to unit 1.
export const lesson: Lesson = {
  id: 'pb-l5',
  title: 'Twin coins',
  buildsOn: ['pb-l2', 'pb-l3'],
  teaches: ['entanglement'],
  steps: [
    {
      kind: 'teach', art: 'twins',
      title: 'Twin coins',
      lines: ['Some pairs of qubits are joined in a special way.', 'Spin them together, and when you look, they always match. This is called entanglement.'],
    },
    {
      kind: 'play', toy: 'twins', goal: 5,
      title: 'Look at both',
      lines: ['Spin the twins and look at both coins. Do it 5 times.'],
      done: 'They matched every time, but you never knew which face it would be.',
    },
    {
      kind: 'choice', id: 'twins-see', concepts: ['entanglement'],
      prompt: 'You spin the twin coins and look at both. What can you see?',
      options: ['Both 0, or both 1', 'One 0 and one 1', 'Always both 0'],
      answer: 0,
      explain: 'They always match. Which face they both show is still a surprise.',
    },
    {
      kind: 'teach', art: 'far-apart',
      title: 'Even far apart',
      lines: ['Take one twin all the way to the Moon.', 'Look at the one here. If it shows 1, the one on the Moon shows 1 too.'],
    },
    {
      kind: 'choice', id: 'friend-sees', concepts: ['entanglement'],
      prompt: 'Your twin coin shows 0. Your friend, far away, looks at the other twin. What do they see?',
      options: ['0', '1', 'It’s 50/50'],
      answer: 0,
      explain: 'Twins always match, so your friend sees 0 too.',
    },
    {
      kind: 'teach', art: 'book',
      title: 'No secret messages',
      lines: ['You can’t choose which face you get. Each look is a surprise.', 'So twins can’t send your friend a message, not even a fast one. Twins are also stranger than two coins glued together, and you’ll see why later.'],
    },
    {
      kind: 'choice', id: 'no-message', concepts: ['entanglement', 'collapse'], recall: 'From Looking changes things',
      prompt: 'Can you use twin coins to send a friend a message?',
      options: ['No: you can’t choose what you see, so you can’t choose a message', 'Yes: turn your coin over and theirs turns over too'],
      answer: 0,
      explain: 'Looking gives a random face, and you can’t pick it. Turning your coin over by hand just breaks the link.',
    },
    {
      kind: 'match', id: 'match-book', concepts: ['qubit', 'collapse', 'interference', 'entanglement'],
      prompt: 'You’ve read the whole picture book! Match each picture to its idea.',
      pairs: [
        ['Spinning coin', 'A qubit'],
        ['Peeking at the coin', 'Measuring'],
        ['Waves that cancel', 'How wrong answers fade away'],
        ['Twin coins', 'Entanglement'],
      ],
      explain: 'Those are four of the biggest ideas in quantum computing. You’ll meet each of them again, with numbers this time.',
    },
    {
      kind: 'teach', art: 'chip',
      title: 'Ready for the next page',
      lines: ['Next, you’ll meet the same ideas with real numbers: qubits, measuring and your first gates.', 'You already know the story.'],
    },
  ],
}
