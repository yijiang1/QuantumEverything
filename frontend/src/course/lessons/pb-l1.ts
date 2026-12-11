import type { Lesson } from '../types'

// Picture book, lesson 1. Our own picture-book opening: big pictures, a line or two of text,
// and a toy to play with before any numbers. The idea is that very small things follow
// different rules from the things we can see.
export const lesson: Lesson = {
  id: 'pb-l1',
  title: 'Tiny things',
  buildsOn: [],
  teaches: ['tiny'],
  steps: [
    {
      kind: 'teach', art: 'ball',
      title: 'This is a ball',
      lines: ['You can hold it, throw it and catch it.', 'What is a ball made of? Let’s look closer.'],
    },
    {
      kind: 'play', toy: 'zoom', goal: 3,
      title: 'Zoom in',
      lines: ['Tap to zoom in, again and again, until you find just one atom.'],
      done: 'That’s one atom. It’s far too small to see with your eyes.',
    },
    {
      kind: 'choice', id: 'smallest', concepts: ['tiny'],
      prompt: 'Which one is the smallest?',
      options: ['A ball', 'Grains of sand', 'One atom'],
      optionArt: ['ball', 'sand', 'atom'],
      answer: 2,
      explain: 'An atom. A ball holds more atoms than there are grains of sand on all the beaches of the world.',
    },
    {
      kind: 'teach', art: 'hair',
      title: 'How small is an atom?',
      lines: ['Line up about half a million atoms side by side.', 'They’d be as wide as one hair on your head.'],
    },
    {
      kind: 'order', id: 'big-to-small', concepts: ['tiny'],
      prompt: 'Put these in order, from the biggest to the smallest.',
      steps: ['A ball', 'A grain of sand', 'One hair, across', 'One atom'],
      explain: 'A grain of sand is wider than a hair, and a hair is about half a million atoms wide.',
    },
    {
      kind: 'teach', art: 'atom',
      title: 'Tiny things have their own rules',
      lines: ['Big things, like balls, follow the rules you already know.', 'Atoms and anything smaller follow quantum rules. They can do things a ball never could.'],
    },
    {
      kind: 'choice', id: 'who-quantum', concepts: ['tiny'],
      prompt: 'Which one follows quantum rules?',
      options: ['A football', 'An atom', 'A bicycle'],
      answer: 1,
      explain: 'Quantum rules matter for very small things like atoms. For a football or a bicycle, the everyday rules work fine.',
    },
    {
      kind: 'teach', art: 'chip',
      title: 'Why it matters',
      lines: ['A quantum computer is built from tiny things on purpose.', 'It uses quantum rules to solve some problems that ordinary computers find too hard.'],
    },
    {
      kind: 'choice', id: 'see-atom', concepts: ['tiny'],
      prompt: 'True or false: you can see one atom with your eyes.',
      options: ['True', 'False'],
      answer: 1,
      explain: 'False. An atom is far too small. Scientists need special microscopes to make pictures of atoms.',
    },
  ],
}
