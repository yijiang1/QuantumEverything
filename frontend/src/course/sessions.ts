// Builds the queue for a lesson or a review session from the lessons and the progress store.
import { isExercise, type Exercise, type Lesson } from './types'
import { LESSONS } from './lessons'
import { OUTLINE } from './outline'
import { CONCEPTS } from './concepts'
import { dueMistakes, strength, type Progress } from './progress'
import { shuffle } from './exercises/common'
import type { QueueItem } from './LessonPlayer'

/** Every lesson in course order, written or not. */
export const PATH = OUTLINE.flatMap(s => s.units.flatMap(u => u.lessons.map(l => ({ ...l, unit: u.id, optional: !!u.optional }))))

export function lessonTitle(id: string) {
  return PATH.find(l => l.id === id)?.title ?? id
}

/** The first lesson in the path not yet finished. Optional lessons (the picture book) are
 *  suggested only until the learner has moved on past them. */
export function nextLesson(p: Progress) {
  const movedOn = PATH.some(l => !l.optional && p.lessons[l.id])
  return PATH.find(l => !p.lessons[l.id] && !(l.optional && movedOn))
}

/** Lessons open in order. An optional unit's lessons open one after another within the unit,
 *  and the lessons after it don't wait for it. */
export function isUnlocked(id: string, p: Progress) {
  const i = PATH.findIndex(l => l.id === id)
  if (i < 0) return false
  if (i === 0 || p.lessons[id]) return true
  const me = PATH[i]
  for (let j = i - 1; j >= 0; j--) {
    const prev = PATH[j]
    if (me.optional ? prev.unit === me.unit : !prev.optional) return !!p.lessons[prev.id]
    if (me.optional) return true
  }
  return true
}

function findExercise(key: string): { lessonId: string; ex: Exercise } | null {
  const [lessonId, exId] = key.split(':')
  const ex = LESSONS[lessonId]?.steps.find((s): s is Exercise => isExercise(s) && s.id === exId)
  return ex ? { lessonId, ex } : null
}

/** A lesson starts with up to two due mistakes from earlier lessons, as a warm-up. */
export function lessonQueue(lesson: Lesson, p: Progress): QueueItem[] {
  const warm = dueMistakes(p)
    .filter(k => !k.startsWith(`${lesson.id}:`))
    .map(findExercise)
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 2)
    .map(({ lessonId, ex }) => ({ step: ex, lessonId, firstTry: true, tag: 'From your review pile' }))
  return [...warm, ...lesson.steps.map(step => ({ step, lessonId: lesson.id, firstTry: true }))]
}

/** Review: every due mistake (up to 10), topped up to 8 items with exercises on the concepts
 *  that are fading, then mixed together so the learner has to recognise each kind of problem. */
export function reviewQueue(p: Progress, practiceAnyway = false): QueueItem[] {
  const items: QueueItem[] = []
  const used = new Set<string>()
  for (const k of dueMistakes(p).slice(0, 10)) {
    const f = findExercise(k)
    if (!f) continue
    used.add(k)
    items.push({ step: f.ex, lessonId: f.lessonId, firstTry: true, tag: `Missed in “${lessonTitle(f.lessonId)}”` })
  }
  const done = Object.keys(p.lessons).filter(id => LESSONS[id])
  const pool = shuffle(done.flatMap(id => LESSONS[id].steps
    .filter(isExercise)
    .map(ex => ({ lessonId: id, ex }))))
  const fading = Object.entries(p.concepts)
    .map(([c, m]) => ({ c, s: strength(m) }))
    .filter(x => practiceAnyway || x.s < 0.5)
    .sort((a, b) => a.s - b.s)
  for (const { c } of fading) {
    if (items.length >= 8) break
    const hit = pool.find(({ lessonId, ex }) => !used.has(`${lessonId}:${ex.id}`) && ex.concepts.includes(c as keyof typeof CONCEPTS))
    if (!hit) continue
    used.add(`${hit.lessonId}:${hit.ex.id}`)
    items.push({ step: hit.ex, lessonId: hit.lessonId, firstTry: true, tag: `Refresh: ${CONCEPTS[c as keyof typeof CONCEPTS]}` })
  }
  if (practiceAnyway) {
    for (const { lessonId, ex } of pool) {
      if (items.length >= 6) break
      if (used.has(`${lessonId}:${ex.id}`)) continue
      used.add(`${lessonId}:${ex.id}`)
      items.push({ step: ex, lessonId, firstTry: true, tag: `From “${lessonTitle(lessonId)}”` })
    }
  }
  return shuffle(items)
}
