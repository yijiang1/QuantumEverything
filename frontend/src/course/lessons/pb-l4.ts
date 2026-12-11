import type { Lesson } from '../types'

// Picture book, lesson 4. Waves can add up or cancel out, and a quantum computer works by making
// wrong answers cancel. Targets the common belief that it "tries every answer at once".
export const lesson: Lesson = {
  id: 'pb-l4',
  title: 'Waves that cancel',
  buildsOn: ['pb-l1'],
  teaches: ['interference'],
  steps: [
    {
      kind: 'teach', art: 'ripples',
      title: 'Two pebbles in a pond',
      lines: ['Each pebble makes ripples.', 'Where the ripples meet, they mix together.'],
    },
    {
      kind: 'teach', art: 'waves-add',
      title: 'Bump meets bump',
      lines: ['When two waves line up, they add up.', 'You get one bigger wave.'],
    },
    {
      kind: 'teach', art: 'waves-cancel',
      title: 'Bump meets dip',
      lines: ['When one wave’s bump meets the other’s dip, they cancel out.', 'Nothing is left but a flat line!'],
    },
    {
      kind: 'play', toy: 'waves', goal: 2,
      title: 'Slide the wave',
      lines: ['Slide the second wave. Find a big wave, then find a flat line.'],
      done: 'You found both. Waves can add up or cancel out.',
    },
    {
      kind: 'choice', id: 'which-cancel', concepts: ['interference'],
      prompt: 'Which picture shows two waves cancelling out?',
      options: ['Picture A', 'Picture B'],
      optionArt: ['waves-add', 'waves-cancel'],
      answer: 1,
      explain: 'The second one. A bump met a dip, so the waves cancelled and left a flat line.',
    },
    {
      kind: 'teach', art: 'chip',
      title: 'Tiny things are wavy too',
      lines: ['Quantum things can add up and cancel like waves.', 'A quantum computer sets things up so wrong answers cancel and the right answer adds up. That’s its big trick.'],
    },
    {
      kind: 'choice', id: 'how-qc', concepts: ['interference'],
      prompt: 'How does a quantum computer find an answer?',
      options: ['Wrong answers cancel out and the right answer adds up', 'It tries every answer at once and shows you them all', 'It guesses until it gets lucky'],
      answer: 0,
      explain: 'It can’t show you every answer: looking gives just one result. The trick is to make the wrong ones cancel so the right one is what you see.',
    },
    {
      kind: 'match', id: 'match-waves', concepts: ['interference'],
      prompt: 'Match each one to what happens.',
      pairs: [
        ['Bump meets bump', 'A bigger wave'],
        ['Bump meets dip', 'A flat line'],
        ['The right answer', 'Adds up'],
        ['The wrong answers', 'Cancel out'],
      ],
      explain: 'Waves that line up add up, waves that don’t cancel out, and a quantum computer uses both.',
    },
    {
      kind: 'choice', id: 'always-bigger', concepts: ['interference'],
      prompt: 'True or false: two waves together are always bigger than one.',
      options: ['True', 'False'],
      answer: 1,
      explain: 'False. A bump and a dip cancel, so two waves can make nothing at all.',
    },
  ],
}
