import type { Lesson } from '../types'

// Picture book, lesson 3. Looking (measuring) stops the spin, looking again gives the same face,
// and a leaning spin sets the odds without telling you any single result.
export const lesson: Lesson = {
  id: 'pb-l3',
  title: 'Looking changes things',
  buildsOn: ['pb-l2'],
  teaches: ['collapse', 'amplitude'],
  steps: [
    {
      kind: 'teach', art: 'peek',
      title: 'Peek!',
      lines: ['When you look at the spinning coin, it stops on 0 or 1.', 'Looking at a qubit is called measuring it.'],
    },
    {
      kind: 'play', toy: 'coin', goal: 3,
      title: 'Look, then look again',
      lines: ['Spin the coin and look. Then look again before you spin it.'],
      done: 'Once you’ve looked, the coin stays on that face until you spin it again.',
    },
    {
      kind: 'choice', id: 'look-again', concepts: ['collapse'], recall: 'From Spinning coins',
      prompt: 'You look and see 1. You look again straight away. What do you see?',
      options: ['1 again', '0 this time', 'It’s spinning again'],
      answer: 0,
      explain: 'Looking stopped it on 1, so it stays 1. Only a new spin gives a new surprise.',
    },
    {
      kind: 'teach', art: 'coin-lean',
      title: 'A leaning spin',
      lines: ['Some spins lean one way.', 'This coin lands on 0 about 3 times out of 4, and on 1 the rest of the time.'],
    },
    {
      kind: 'play', toy: 'lean-coin', goal: 8,
      title: 'Spin the leaning coin',
      lines: ['Spin it 8 times and watch the tally.'],
      done: 'Mostly 0s! The lean sets the odds, but each look is still a surprise.',
    },
    {
      kind: 'fill', id: 'lean-8', concepts: ['amplitude'],
      prompt: 'A coin lands on 0 three times out of four. You spin it 8 times. About how many 0s do you expect?',
      after: 'zeros',
      accept: [6], tolerance: 0.5,
      hint: 'Three out of every four spins. How many fours are in 8?',
      explain: 'Three in four of 8 spins is 6. A real try might give 5 or 7, because each spin is a surprise.',
    },
    {
      kind: 'order', id: 'look-steps', concepts: ['collapse'],
      prompt: 'Put these in the order they happen.',
      steps: ['Spin the coin', 'Look at it', 'See 0 or 1', 'Look again and see the same face'],
      explain: 'Looking stops the spin, and after that the coin stays on the face you saw.',
    },
    {
      kind: 'choice', id: 'peek-free', concepts: ['collapse'],
      prompt: 'True or false: you can look at a spinning qubit without stopping its spin.',
      options: ['True', 'False'],
      answer: 1,
      explain: 'False. Looking always stops it on 0 or 1. That’s one of the big quantum rules.',
    },
  ],
}
