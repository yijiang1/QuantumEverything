// Badges for milestones on the path. Each badge measures progress toward a target, so a
// locked badge can show how close it is ("4 of 7 days"). Earned badges are stored with
// the date in progress.ts and are kept even if, say, a streak later breaks.
import { getProgress, grantBadges, type Progress } from './progress'
import { courseStats, type CourseStats } from './tracker'
import { OUTLINE } from './outline'

export type BadgeIcon = 'spark' | 'star' | 'flame' | 'clock' | 'review' | 'mend' | 'unit' | 'crown' | 'math' | 'physics' | 'section' | 'xp' | 'trophy'

export interface Badge {
  id: string
  title: string
  blurb: string
  icon: BadgeIcon
  /** [where the learner is, what the badge needs] */
  measure: (p: Progress, s: CourseStats) => [number, number]
  unit?: string
}

const SECTION_NAMES: Record<string, string> = {
  s1: 'First steps', s2: 'Fluent in qubits', s3: 'Circuit builder', s4: 'Algorithm hunter',
  s5: 'Error corrector', s6: 'Hardware insider', s7: 'At the frontier',
}

const PICTURE_BOOK = OUTLINE.flatMap(s => s.units.filter(u => u.optional).flatMap(u => u.lessons.map(l => l.id)))

export const BADGES: Badge[] = [
  { id: 'first-lesson', title: 'First qubit', blurb: 'Finish your first lesson', icon: 'spark', measure: (_, s) => [s.lessonsDone, 1] },
  { id: 'picture-book', title: 'Story time', blurb: 'Read the whole quantum picture book', icon: 'spark', measure: p => [PICTURE_BOOK.filter(id => p.lessons[id]).length, PICTURE_BOOK.length], unit: 'lessons' },
  { id: 'perfect-1', title: 'Spotless', blurb: 'Finish a lesson with no mistakes', icon: 'star', measure: p => [p.perfect, 1] },
  { id: 'perfect-10', title: 'Sharp eye', blurb: 'Finish 10 lessons with no mistakes', icon: 'star', measure: p => [p.perfect, 10], unit: 'lessons' },
  { id: 'streak-3', title: 'Warming up', blurb: 'Learn 3 days in a row', icon: 'flame', measure: p => [p.streak.best, 3], unit: 'days' },
  { id: 'streak-7', title: 'One week', blurb: 'Learn 7 days in a row, and earn a rest day', icon: 'flame', measure: p => [p.streak.best, 7], unit: 'days' },
  { id: 'streak-30', title: 'One month', blurb: 'Learn 30 days in a row', icon: 'flame', measure: p => [p.streak.best, 30], unit: 'days' },
  { id: 'streak-100', title: 'Hundred days', blurb: 'Learn 100 days in a row', icon: 'flame', measure: p => [p.streak.best, 100], unit: 'days' },
  { id: 'time-60', title: 'First hour', blurb: 'Spend an hour learning, 10 minutes at a time', icon: 'clock', measure: p => [p.totalMinutes, 60], unit: 'minutes' },
  { id: 'time-600', title: 'Ten hours', blurb: 'Spend ten hours learning', icon: 'clock', measure: p => [p.totalMinutes, 600], unit: 'minutes' },
  { id: 'review-1', title: 'Second look', blurb: 'Finish a review session', icon: 'review', measure: p => [p.reviews, 1] },
  { id: 'review-25', title: 'Regular reviewer', blurb: 'Finish 25 review sessions', icon: 'review', measure: p => [p.reviews, 25], unit: 'reviews' },
  { id: 'mend-10', title: 'Mistake mender', blurb: 'Review 10 missed questions until they stick', icon: 'mend', measure: (_, s) => [s.mistakesMastered, 10], unit: 'questions' },
  { id: 'unit-1', title: 'Unit done', blurb: 'Finish every lesson in a unit', icon: 'unit', measure: (_, s) => [s.unitsComplete, 1] },
  { id: 'mastered-1', title: 'Mastered', blurb: 'Master a unit: all lessons done and its review pile cleared', icon: 'crown', measure: (_, s) => [s.unitsMastered, 1] },
  { id: 'mastered-10', title: 'Ten crowns', blurb: 'Master 10 units', icon: 'crown', measure: (_, s) => [s.unitsMastered, 10], unit: 'units' },
  { id: 'math-1', title: 'Math warm-up', blurb: 'Finish your first math unit', icon: 'math', measure: (_, s) => [s.tracks.math.unitsDone, 1] },
  { id: 'math-all', title: 'Math foundations', blurb: 'Finish every math unit', icon: 'math', measure: (_, s) => [s.tracks.math.unitsDone, s.tracks.math.units], unit: 'units' },
  { id: 'physics-1', title: 'Physics warm-up', blurb: 'Finish your first physics unit', icon: 'physics', measure: (_, s) => [s.tracks.physics.unitsDone, 1] },
  { id: 'physics-all', title: 'Physics foundations', blurb: 'Finish every physics unit', icon: 'physics', measure: (_, s) => [s.tracks.physics.unitsDone, s.tracks.physics.units], unit: 'units' },
  ...OUTLINE.map((sec, i): Badge => ({
    id: `section-${sec.id}`, title: SECTION_NAMES[sec.id] ?? sec.title, blurb: `Finish part ${i + 1}: ${sec.title}`, icon: 'section',
    measure: (_, s) => { const x = s.sections.find(y => y.section.id === sec.id)!; return [x.unitsDone, x.units] }, unit: 'units',
  })),
  { id: 'xp-500', title: '500 XP', blurb: 'Earn 500 XP', icon: 'xp', measure: p => [p.xp, 500], unit: 'XP' },
  { id: 'xp-2000', title: '2,000 XP', blurb: 'Earn 2,000 XP', icon: 'xp', measure: p => [p.xp, 2000], unit: 'XP' },
  { id: 'course', title: 'Quantum path complete', blurb: 'Finish every lesson on the path', icon: 'trophy', measure: (_, s) => [s.lessonsDone, s.lessonsDone + s.remaining], unit: 'lessons' },
]

export function badgeProgress(p: Progress, s = courseStats(p)) {
  return BADGES.map(b => {
    const [now, target] = b.measure(p, s)
    return { badge: b, now: Math.min(now, target), target, earned: p.badges[b.id] ?? (now >= target ? 'now' : undefined) }
  })
}

/** Judge every badge against the stored progress and save the new ones. Returns what was earned. */
export function awardBadges(): Badge[] {
  const p = getProgress()
  const s = courseStats(p)
  const fresh = BADGES.filter(b => !p.badges[b.id] && (([now, target]) => now >= target)(b.measure(p, s)))
  grantBadges(fresh.map(b => b.id))
  return fresh
}
