// Course-wide progress: how far along the path a learner is, unit by unit and track by track,
// how long the whole path takes at 10 minutes a day, and when each unit counts as mastered.
import { OUTLINE } from './outline'
import { MASTERED, addDays, today, type Progress } from './progress'
import type { Lesson, SectionPlan, Track, UnitPlan } from './types'

/** Every lesson is written to take about this long, so one lesson a day fits a 10-minute goal. */
export const MINUTES_PER_LESSON = 10

export const TRACKS: Record<Track, { label: string; short: string; chip: string; bar: string; cell: string; ring: string }> = {
  quantum: { label: 'Quantum computing', short: 'Quantum', chip: 'bg-brand-50 text-brand-700', bar: 'bg-brand-500', cell: 'bg-brand-500 border-brand-600', ring: 'border-brand-400' },
  math: { label: 'Math', short: 'Math', chip: 'bg-cyan-50 text-cyan-700', bar: 'bg-cyan-500', cell: 'bg-cyan-500 border-cyan-600', ring: 'border-cyan-400' },
  physics: { label: 'Physics', short: 'Physics', chip: 'bg-violet-50 text-violet-700', bar: 'bg-violet-500', cell: 'bg-violet-500 border-violet-600', ring: 'border-violet-400' },
}

/** Every unit in order. `n` is the unit's number; optional units (the picture book) get 0 and no number. */
export const UNITS: { unit: UnitPlan; section: SectionPlan; n: number }[] = (() => {
  let n = 0
  return OUTLINE.flatMap(section => section.units.map(unit => ({ unit, section, n: unit.optional ? 0 : ++n })))
})()

/** What a unit is called on screen: "Unit 3", or "Picture book" for an optional one. */
export const unitLabel = (n: number) => n ? `Unit ${n}` : 'Picture book'

export const TOTAL_LESSONS = UNITS.reduce((n, { unit }) => n + unit.lessons.length, 0)
/** The path without the optional units, which a learner can skip. */
export const CORE_UNITS = UNITS.filter(x => !x.unit.optional).length
export const CORE_LESSONS = UNITS.reduce((n, { unit }) => n + (unit.optional ? 0 : unit.lessons.length), 0)
export const OPTIONAL_LESSONS = TOTAL_LESSONS - CORE_LESSONS

export function trackTotals(track: Track) {
  const units = UNITS.filter(x => x.unit.track === track && !x.unit.optional)
  return { units: units.length, lessons: units.reduce((n, x) => n + x.unit.lessons.length, 0) }
}

/** How long the path takes at a number of minutes a day. */
export function planLength(lessons = CORE_LESSONS, minutesPerDay = MINUTES_PER_LESSON) {
  const perDay = Math.max(minutesPerDay, 1) / MINUTES_PER_LESSON
  const days = Math.ceil(lessons / perDay)
  return { days, weeks: Math.round(days / 7), months: Math.round(days / 30.4) }
}

/** A rough time for a written lesson: reading cards and answering, by exercise type. */
export function estimateMinutes(lesson: Lesson) {
  const per: Record<string, number> = { teach: 0.75, play: 1.5, choice: 0.5, fill: 0.5, match: 0.75, order: 0.75, circuit: 1.5, lab: 1.5 }
  return lesson.steps.reduce((m, s) => m + (per[s.kind] ?? 0.75), 0)
}

export type UnitState = 'new' | 'started' | 'complete' | 'mastered'

/** A unit is complete when every lesson is done, and mastered when, on top of that, every
 *  question missed in it has come back right five times in review (or none were missed). */
export function unitProgress(p: Progress, unit: UnitPlan) {
  const total = unit.lessons.length
  const done = unit.lessons.filter(l => p.lessons[l.id]).length
  const ids = new Set(unit.lessons.map(l => l.id))
  const open = Object.entries(p.mistakes).filter(([k, m]) => ids.has(k.split(':')[0]) && m.box < MASTERED).length
  const state: UnitState = done === 0 ? 'new' : done < total ? 'started' : open ? 'complete' : 'mastered'
  return { done, total, open, state }
}

/** Optional units count toward progress only once the learner has started them, so skipping the
 *  picture book never leaves the path stuck short of 100%. */
export function courseStats(p: Progress) {
  const all = UNITS.map(x => ({ ...x, ...unitProgress(p, x.unit) }))
  const units = all.filter(u => !u.unit.optional || u.done > 0)
  const lessonsDone = units.reduce((n, u) => n + u.done, 0)
  const lessons = units.reduce((n, u) => n + u.total, 0)
  const byTrack = (track: Track) => {
    const us = units.filter(u => u.unit.track === track)
    return {
      lessonsDone: us.reduce((n, u) => n + u.done, 0),
      lessons: us.reduce((n, u) => n + u.total, 0),
      unitsDone: us.filter(u => u.state === 'complete' || u.state === 'mastered').length,
      units: us.length,
    }
  }
  const sections = OUTLINE.map(s => {
    const us = units.filter(u => u.section.id === s.id && !u.unit.optional)
    return { section: s, unitsDone: us.filter(u => u.state === 'complete' || u.state === 'mastered').length, units: us.length }
  })
  const remaining = lessons - lessonsDone
  const pace = planLength(remaining, p.goal)
  return {
    /** Every unit, the picture book included, for the course map. */
    units: all,
    /** Units that count toward progress. */
    unitCount: units.length,
    lessonsDone,
    lessons,
    percent: Math.floor((lessonsDone / lessons) * 100),
    unitsComplete: units.filter(u => u.state === 'complete' || u.state === 'mastered').length,
    unitsMastered: units.filter(u => u.state === 'mastered').length,
    mistakesMastered: Object.values(p.mistakes).filter(m => m.box >= MASTERED).length,
    tracks: { quantum: byTrack('quantum'), math: byTrack('math'), physics: byTrack('physics') },
    sections,
    remaining,
    daysLeft: pace.days,
    finishDate: addDays(today(), pace.days),
  }
}

export type CourseStats = ReturnType<typeof courseStats>
