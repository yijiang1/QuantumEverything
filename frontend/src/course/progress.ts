// Learner progress, kept in this browser only (localStorage), since the site has no server.
// Four things are tracked:
// - XP, minutes spent each day against a daily goal (10 minutes by default, about one lesson),
//   and a streak of days with at least one finished lesson or review. Every 7 days in a row
//   earns a rest day (up to 2), which covers a missed day instead of breaking the streak.
// - Badges earned, with the date (the rules are in achievements.ts).
// - Mistakes: every exercise answered wrong goes into a review pile and comes back on an
//   expanding schedule (Leitner boxes: 1, 3, 7, 14 and 30 days) until it is right five times.
// - Concept strength: each concept has a memory half-life h in days, and its strength is
//   2^(-days since practice / h), as in Duolingo's half-life regression. A right answer on a
//   new day doubles h, a wrong one halves it, so review can pick the concepts that are fading.
import { useSyncExternalStore } from 'react'
import type { ConceptId } from './types'

const KEY = 'qe-course-v1'
const DAY = 86_400_000
export const BOX_DAYS = [1, 3, 7, 14, 30]
export const MASTERED = BOX_DAYS.length

export interface Mistake {
  box: number   // 0 = just missed; MASTERED = retired
  due: string   // local date, YYYY-MM-DD
  misses: number
  first: string
}

export interface ConceptMemory {
  h: number     // half-life in days
  last: number  // time last practised, ms
  lastDay: string
  right: number
  wrong: number
}

export interface Progress {
  version: 1
  xp: number
  goal: number                        // minutes a day
  days: Record<string, number>        // XP earned per local date (last 60 days)
  minutes: Record<string, number>     // minutes spent per local date (last 60 days)
  totalMinutes: number
  streak: { count: number; last: string; best: number; freezes: number }
  reviews: number                     // review sessions finished
  perfect: number                     // lessons finished with no mistakes
  badges: Record<string, string>      // badge id -> date earned
  lessons: Record<string, { best: number; runs: number; last: string }>
  mistakes: Record<string, Mistake>   // key: lessonId:exerciseId
  concepts: Partial<Record<ConceptId, ConceptMemory>>
}

export const GOAL_MINUTES = [5, 10, 15, 20]
export const MAX_FREEZES = 2

const EMPTY: Progress = {
  version: 1, xp: 0, goal: 10, days: {}, minutes: {}, totalMinutes: 0,
  streak: { count: 0, last: '', best: 0, freezes: 0 }, reviews: 0, perfect: 0, badges: {},
  lessons: {}, mistakes: {}, concepts: {},
}

export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function addDays(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number)
  return today(new Date(y, m - 1, d + n))
}
/** Whole days from one local date to another. */
export function daysBetween(from: string, to: string) {
  const [a, b] = [from, to].map(x => { const [y, m, d] = x.split('-').map(Number); return Date.UTC(y, m - 1, d) })
  return Math.round((b - a) / DAY)
}

let cached: Progress | null = null
const listeners = new Set<() => void>()

function read(): Progress {
  if (cached) return cached
  try {
    const raw = localStorage.getItem(KEY)
    const p = raw ? JSON.parse(raw) : null
    cached = p?.version === 1 ? { ...EMPTY, ...p, streak: { ...EMPTY.streak, ...p.streak } } : EMPTY
  } catch {
    cached = EMPTY
  }
  return cached!
}

function write(p: Progress) {
  cached = p
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* storage blocked: keep it for this visit */ }
  listeners.forEach(l => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => { if (e.key === KEY) { cached = null; listeners.forEach(l => l()) } })
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    l => { listeners.add(l); return () => { listeners.delete(l) } },
    read,
    () => EMPTY,
  )
}

/** Days in a row. It is still alive if the last day was today or yesterday, or if the days
 *  missed since then can be covered by saved rest days. */
export function streakNow(p: Progress) {
  if (!p.streak.last) return 0
  const missed = daysBetween(p.streak.last, today()) - 1
  return missed <= p.streak.freezes ? p.streak.count : 0
}

export function strength(m: ConceptMemory | undefined, now = Date.now()) {
  if (!m) return 0
  return Math.pow(2, -(now - m.last) / DAY / m.h)
}

export function dueMistakes(p: Progress) {
  const t = today()
  return Object.entries(p.mistakes).filter(([, m]) => m.box < MASTERED && m.due <= t).map(([k]) => k)
}

/** One answer, recorded as it's given. `firstTry` is false for a re-asked item later in the
 *  same session; only first tries move the review pile. */
export function recordAnswer(key: string, concepts: ConceptId[], right: boolean, opts: { firstTry: boolean; review: boolean }) {
  const p = read()
  const t = today()
  const now = Date.now()
  const nextConcepts = { ...p.concepts }
  for (const c of concepts) {
    const m = nextConcepts[c] ?? { h: 1, last: now, lastDay: '', right: 0, wrong: 0 }
    let h = m.h
    if (opts.firstTry) {
      if (right && m.lastDay && m.lastDay !== t) h = Math.min(h * 2, 180)
      if (!right) h = Math.max(h / 2, 0.5)
    }
    nextConcepts[c] = { h, last: now, lastDay: t, right: m.right + (right ? 1 : 0), wrong: m.wrong + (right ? 0 : 1) }
  }
  const mistakes = { ...p.mistakes }
  const m = mistakes[key]
  if (opts.firstTry) {
    if (!right) {
      // A fresh miss can be reviewed today; a miss in review comes back tomorrow.
      mistakes[key] = { box: 0, due: m && opts.review ? addDays(t, 1) : t, misses: (m?.misses ?? 0) + 1, first: m?.first ?? t }
    } else if (m && m.box < MASTERED && (opts.review || m.due <= t)) {
      const box = m.box + 1
      mistakes[key] = { ...m, box, due: box >= MASTERED ? m.due : addDays(t, BOX_DAYS[box - 1]) }
    }
  }
  write({ ...p, concepts: nextConcepts, mistakes })
}

/** A finished lesson or review: XP, minutes, streak and the lesson's best score. */
export function finishSession(lessonId: string | null, xp: number, accuracy: number, minutes: number) {
  const p = read()
  const t = today()
  const cutoff = addDays(t, -60)
  const days = { ...p.days, [t]: (p.days[t] ?? 0) + xp }
  const mins = { ...p.minutes, [t]: (p.minutes[t] ?? 0) + minutes }
  for (const d of Object.keys(days)) if (d < cutoff) delete days[d]
  for (const d of Object.keys(mins)) if (d < cutoff) delete mins[d]
  const s = p.streak
  let streak = s
  let usedFreezes = 0
  if (s.last !== t) {
    const missed = s.last ? daysBetween(s.last, t) - 1 : Infinity
    const alive = missed <= s.freezes
    usedFreezes = alive ? missed : 0
    const count = alive ? s.count + 1 : 1
    const earned = count % 7 === 0 ? 1 : 0
    streak = { count, last: t, best: Math.max(s.best, count), freezes: Math.min(MAX_FREEZES, (alive ? s.freezes - usedFreezes : s.freezes) + earned) }
  }
  const lessons = { ...p.lessons }
  if (lessonId) {
    const prev = lessons[lessonId]
    lessons[lessonId] = { best: Math.max(prev?.best ?? 0, accuracy), runs: (prev?.runs ?? 0) + 1, last: t }
  }
  write({
    ...p, xp: p.xp + xp, days, minutes: mins, totalMinutes: p.totalMinutes + minutes, streak, lessons,
    reviews: p.reviews + (lessonId ? 0 : 1),
    perfect: p.perfect + (lessonId && accuracy === 100 ? 1 : 0),
  })
  return { streak: streak.count, extended: s.last !== t, usedFreezes, earnedFreeze: streak.freezes > s.freezes - usedFreezes }
}

/** Badges are judged in achievements.ts; this stores the ones newly earned. */
export function grantBadges(ids: string[]) {
  if (!ids.length) return
  const p = read()
  const t = today()
  write({ ...p, badges: { ...p.badges, ...Object.fromEntries(ids.map(id => [id, t])) } })
}

export function getProgress() { return read() }

export function setGoal(goal: number) { write({ ...read(), goal }) }

export function resetProgress() { write(EMPTY) }
