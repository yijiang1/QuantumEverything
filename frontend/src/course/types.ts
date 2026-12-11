// The Quantum path course: types shared by the outline, the lessons and the player.

/** A concept a lesson teaches. Exercises are tagged with the concepts they practise, so later
 *  lessons can reuse earlier ones and review can pick the concepts that are fading. */
export type ConceptId =
  | 'tiny' | 'qubit' | 'ket' | 'amplitude' | 'collapse' | 'shots' | 'readout'
  | 'circuit' | 'x-gate' | 'h-gate' | 'interference' | 'entanglement'

/** Pictures drawn in art.tsx, for the picture-book lessons. */
export type ArtName =
  | 'ball' | 'sand' | 'atoms' | 'atom' | 'hair' | 'coin-heads' | 'coin-tails' | 'coin-spin' | 'coin-lean'
  | 'peek' | 'ripples' | 'waves-add' | 'waves-cancel' | 'twins' | 'twins-0' | 'twins-1' | 'far-apart' | 'chip' | 'book'

export type GateName = 'X' | 'H' | 'Z'

interface Base {
  /** Stable within its lesson: mistakes and review are keyed on `lessonId:id`. */
  id: string
  concepts: ConceptId[]
  /** Shown when the answer is checked, right or wrong. */
  explain: string
  /** Set on items that bring back an earlier lesson's idea, to show the learner. */
  recall?: string
}

export interface ChoiceExercise extends Base {
  kind: 'choice'
  prompt: string
  options: string[]
  answer: number
  /** A picture shown above the question. */
  art?: ArtName
  /** One picture per option: the options show as big picture cards with the text as a caption. */
  optionArt?: ArtName[]
}

export interface FillExercise extends Base {
  kind: 'fill'
  prompt: string
  /** Text before and after the box, e.g. "P(1) =" and "%". */
  before?: string
  after?: string
  /** Accepted numbers; an answer within `tolerance` of any of them is right. */
  accept: number[]
  tolerance?: number
  hint?: string
}

export interface MatchExercise extends Base {
  kind: 'match'
  prompt: string
  pairs: [string, string][]
}

export interface OrderExercise extends Base {
  kind: 'order'
  prompt: string
  /** The steps in the right order. */
  steps: string[]
  /** Extra chips that don't belong anywhere in the answer. */
  distractors?: string[]
}

export interface CircuitExercise extends Base {
  kind: 'circuit'
  prompt: string
  palette: GateName[]
  slots: number
  /** Target probability of reading 1, checked to within 0.01. */
  targetP1: number
  /** Exact gate counts the answer must use, e.g. { H: 2, X: 1 }. */
  uses?: Partial<Record<GateName, number>>
  /** The learner must run shots before checking. */
  needShots?: boolean
}

export interface LabExercise extends Base {
  kind: 'lab'
  prompt: string
  /** Range the probability of reading 1 must land in. */
  targetP1: [number, number]
}

export type Exercise = ChoiceExercise | FillExercise | MatchExercise | OrderExercise | CircuitExercise | LabExercise

/** A short teaching card between exercises. Lines are paragraphs; a line starting with "=" is a formula.
 *  With `art`, it shows as a picture-book page: a big picture and a line or two of large text. */
export interface Teach {
  kind: 'teach'
  title: string
  lines: string[]
  art?: ArtName
}

/** A toy to play with, not graded: Continue unlocks once the learner has played `goal` times. */
export interface Play {
  kind: 'play'
  title: string
  lines: string[]
  toy: 'zoom' | 'coin' | 'lean-coin' | 'waves' | 'twins'
  goal: number
  /** Said once the goal is reached. */
  done: string
}

export type Step = Teach | Play | Exercise

export function isExercise(s: Step): s is Exercise {
  return s.kind !== 'teach' && s.kind !== 'play'
}

export interface Lesson {
  id: string
  title: string
  /** Lessons whose ideas this one reuses. */
  buildsOn: string[]
  teaches: ConceptId[]
  steps: Step[]
}

export type Level = 'beginner' | 'intermediate' | 'advanced'

export interface SitePage { to: string; label: string }

/** The three strands of the course: quantum computing itself, and the math and physics it rests on. */
export type Track = 'quantum' | 'math' | 'physics'

export interface ExternalLink { label: string; url: string }

export interface UnitPlan {
  id: string
  track: Track
  title: string
  summary: string
  /** Lesson titles in order. A lesson is playable once it has content in lessons/. */
  lessons: { id: string; title: string }[]
  /** Interactive demo or game planned for the unit. */
  demo?: string
  /** Ids from learn.json: the free courses and notes to go deeper. */
  resources: string[]
  /** Pages of this site the unit draws on. */
  pages?: SitePage[]
  /** Free math and physics material that isn't on the Learn page. */
  extra?: ExternalLink[]
  /** Can be skipped: later lessons don't wait for it. */
  optional?: boolean
}

export interface SectionPlan {
  id: string
  title: string
  level: Level
  summary: string
  units: UnitPlan[]
}
