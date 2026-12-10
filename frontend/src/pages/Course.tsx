import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpenCheck, Check, ChevronDown, ExternalLink, Flame, Gamepad2, Lock, RotateCcw, Star, Zap } from 'lucide-react'
import { OUTLINE } from '../course/outline'
import { LESSONS } from '../course/lessons'
import { CONCEPTS } from '../course/concepts'
import { BOX_DAYS, MASTERED, addDays, dueMistakes, resetProgress, setGoal, streakNow, strength, today, useProgress, type Progress } from '../course/progress'
import { isUnlocked, nextLesson } from '../course/sessions'
import type { ConceptId, UnitPlan } from '../course/types'
import { loadData, useData, type LearnResource } from '../lib/data'
import { LEVELS } from './Learn'

const GOALS = [10, 20, 30, 50]

function when(day: string) {
  if (day === addDays(today(), 1)) return 'tomorrow'
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

function Stats({ p }: { p: Progress }) {
  const streak = streakNow(p)
  const todayXp = p.days[today()] ?? 0
  const pct = Math.min(100, (todayXp / p.goal) * 100)
  return (
    <div className="grid grid-cols-3 gap-3 *:min-w-0">
      <div className="rounded-xl border border-gray-200 bg-surface p-3">
        <div className={`flex items-center gap-1.5 text-2xl font-bold tabular-nums ${streak ? 'text-orange-600' : 'text-gray-400'}`}><Flame className="w-6 h-6" />{streak}</div>
        <div className="text-xs text-gray-500">{streak === 1 ? 'day streak' : 'days streak'}{streak > 0 && p.streak.last !== today() ? ', keep it today' : ''}</div>
      </div>
      <div className="rounded-xl border border-gray-200 bg-surface p-3">
        <div className="flex items-center gap-1.5 text-2xl font-bold tabular-nums text-amber-600"><Zap className="w-6 h-6" />{p.xp}</div>
        <div className="text-xs text-gray-500">total XP</div>
      </div>
      <div className="rounded-xl border border-gray-200 bg-surface p-3 space-y-1.5">
        <div className="flex items-baseline justify-between gap-1">
          <span className="text-sm font-medium text-gray-900 tabular-nums">{Math.min(todayXp, p.goal)}/{p.goal}</span>
          <select value={p.goal} onChange={e => setGoal(Number(e.target.value))} aria-label="Daily goal in XP" className="bg-transparent text-xs text-gray-500 min-h-0">
            {GOALS.map(g => <option key={g} value={g}>{g} XP a day</option>)}
          </select>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} /></div>
        <div className="text-xs text-gray-500">{pct >= 100 ? 'Goal met today' : 'today’s goal'}</div>
      </div>
    </div>
  )
}

function ReviewCard({ p }: { p: Progress }) {
  const due = dueMistakes(p).length
  const all = Object.values(p.mistakes)
  const learning = all.filter(m => m.box < MASTERED).length
  const mastered = all.length - learning
  const upcoming = all.filter(m => m.box < MASTERED).map(m => m.due).sort()[0]
  const seen = (Object.entries(p.concepts) as [ConceptId, NonNullable<Progress['concepts'][ConceptId]>][])
    .map(([c, m]) => ({ c, s: strength(m) }))
    .sort((a, b) => a.s - b.s)
  const fading = seen.filter(x => x.s < 0.5).length
  if (!seen.length) return null
  return (
    <section className="rounded-xl border border-gray-200 bg-surface p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <RotateCcw className="w-5 h-5 text-brand-600" />
        <div className="flex-1 min-w-[12rem]">
          <h2 className="font-semibold text-gray-900">
            {due ? `${due} ${due === 1 ? 'mistake' : 'mistakes'} to review` : fading ? `${fading} ${fading === 1 ? 'concept is' : 'concepts are'} fading` : 'Review pile is clear for today'}
          </h2>
          <p className="text-xs text-gray-500">
            {learning} in your review pile, {mastered} mastered.{!due && upcoming ? ` The next one comes back ${when(upcoming) === 'tomorrow' ? 'tomorrow' : `on ${when(upcoming)}`}.` : ''} Missed questions return after {BOX_DAYS.join(', ')} days until you get them right five times.
          </p>
        </div>
        <Link to="/course/review" className={`rounded-xl font-semibold px-5 min-h-11 flex items-center ${due || fading ? 'bg-brand-solid hover:bg-brand-solid-hover text-on-brand' : 'border-2 border-gray-300 text-gray-800'}`}>
          {due || fading ? 'Start review' : 'Practise'}
        </Link>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">How well you remember</h3>
        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
          {seen.map(({ c, s }) => (
            <div key={c} className="flex items-center gap-2 text-sm">
              <span className="flex-1 truncate text-gray-700">{CONCEPTS[c]}</span>
              <div className="w-24 h-2 rounded-full bg-gray-100 overflow-hidden" title={`${Math.round(s * 100)}%`}>
                <div className={`h-full rounded-full ${s < 0.5 ? 'bg-rose-400' : s < 0.8 ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${Math.max(s * 100, 4)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function LessonNode({ id, title, index, p, current }: { id: string; title: string; index: number; p: Progress; current: boolean }) {
  const written = !!LESSONS[id]
  const done = p.lessons[id]
  const open = written && isUnlocked(id, p)
  const circle = done ? 'bg-amber-100 text-amber-700 border-amber-400'
    : open ? 'bg-brand-solid text-on-brand border-brand-700'
    : 'bg-gray-100 text-gray-400 border-gray-200'
  const inner = (
    <>
      <span className={`relative w-12 h-12 shrink-0 rounded-full border-b-4 flex items-center justify-center ${circle} ${current ? 'ring-4 ring-brand-200' : ''}`}>
        {done ? (done.best === 100 ? <Star className="w-5 h-5 fill-current" /> : <Check className="w-6 h-6" />) : open ? <span className="font-bold">{index + 1}</span> : <Lock className="w-4 h-4" />}
      </span>
      <span className="min-w-0">
        <span className={`block text-sm font-medium ${open || done ? 'text-gray-900' : 'text-gray-500'}`}>{title}</span>
        <span className="block text-xs text-gray-500">
          {done ? `Done · best ${done.best}% · tap to practise` : current ? 'Start here · about 5 minutes' : written ? 'Locked: finish the lesson before' : 'Coming soon'}
        </span>
      </span>
    </>
  )
  // A gentle zigzag, like a path.
  const shift = ['ml-0', 'ml-6', 'ml-10', 'ml-6'][index % 4]
  return open
    ? <Link to={`/course/${id}`} className={`flex items-center gap-3 rounded-xl p-1.5 hover:bg-gray-50 ${shift}`}>{inner}</Link>
    : <div className={`flex items-center gap-3 p-1.5 ${shift}`}>{inner}</div>
}

function Unit({ unit, n, p, nextId, resources, startOpen }: { unit: UnitPlan; n: number; p: Progress; nextId?: string; resources: Map<string, LearnResource>; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const done = unit.lessons.filter(l => p.lessons[l.id]).length
  const written = unit.lessons.filter(l => LESSONS[l.id]).length
  return (
    <div className="rounded-xl border border-gray-200 bg-surface">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full text-left p-4 flex items-start gap-3">
        <span className="text-xs font-semibold text-brand-700 bg-brand-50 rounded-md px-2 py-1 shrink-0 tabular-nums">Unit {n}</span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-gray-900">{unit.title}</span>
          <span className="block text-sm text-gray-600">{unit.summary}</span>
          <span className="block text-xs text-gray-500 mt-1">
            {unit.lessons.length} lessons{done ? ` · ${done} done` : ''}{written ? '' : ' · planned'}
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 grid md:grid-cols-[1fr_16rem] gap-5">
          <div className="space-y-1.5">
            {unit.lessons.map((l, i) => <LessonNode key={l.id} id={l.id} title={l.title} index={i} p={p} current={l.id === nextId && !!LESSONS[l.id]} />)}
          </div>
          <div className="space-y-4 text-sm">
            {unit.demo && (
              <div className="flex gap-2 text-gray-700"><Gamepad2 className="w-4 h-4 mt-0.5 shrink-0 text-violet-500" /><span><span className="font-medium">Interactive:</span> {unit.demo}</span></div>
            )}
            {unit.resources.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Go deeper</h4>
                <ul className="space-y-1">
                  {unit.resources.map(id => {
                    const r = resources.get(id)
                    return r ? (
                      <li key={id}>
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline inline-flex items-start gap-1">
                          {r.title}<ExternalLink className="w-3 h-3 mt-1 shrink-0 text-gray-400" />
                        </a>
                        <span className="block text-xs text-gray-500">{r.provider}</span>
                      </li>
                    ) : null
                  })}
                </ul>
              </div>
            )}
            {unit.pages && unit.pages.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">On this site</h4>
                <ul className="space-y-1">{unit.pages.map(pg => <li key={pg.to}><Link to={pg.to} className="text-brand-700 hover:underline">{pg.label}</Link></li>)}</ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Course() {
  const p = useProgress()
  const { data: learn } = useData(() => loadData<LearnResource[]>('learn.json').catch(() => [] as LearnResource[]))
  const resources = new Map((learn ?? []).map(r => [r.id, r]))
  const next = nextLesson(p)
  const [confirmReset, setConfirmReset] = useState(false)
  let unitNo = 0

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Quantum path</h1>
        <p className="text-gray-600 max-w-2xl">
          A long course in five-minute lessons, from your first qubit to today’s research. Every lesson mixes short ideas with practice, brings back what came before, and saves your mistakes for review.
        </p>
        {next && LESSONS[next.id] && (
          <Link to={`/course/${next.id}`} className="inline-flex items-center gap-2 rounded-xl bg-brand-solid hover:bg-brand-solid-hover text-on-brand font-semibold px-5 min-h-12">
            <BookOpenCheck className="w-5 h-5" />{Object.keys(p.lessons).length ? 'Continue' : 'Start'}: {next.title}
          </Link>
        )}
      </div>

      <Stats p={p} />
      <ReviewCard p={p} />

      {OUTLINE.map(section => (
        <section key={section.id} className="space-y-3">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{LEVELS[section.level].label}</span>
            </div>
            <p className="text-sm text-gray-500">{section.summary}</p>
          </div>
          <div className="space-y-2">
            {section.units.map(unit => {
              unitNo += 1
              return <Unit key={unit.id} unit={unit} n={unitNo} p={p} nextId={next?.id} resources={resources} startOpen={unit.lessons.some(l => l.id === next?.id) || (unitNo === 1 && !next)} />
            })}
          </div>
        </section>
      ))}

      <div className="text-xs text-gray-500 space-y-2 border-t border-gray-200 pt-4">
        <p>Your progress, streak and review pile are saved in this browser only. Nothing is sent anywhere, so a different browser or device starts fresh.</p>
        {confirmReset ? (
          <p className="flex flex-wrap items-center gap-2">
            Erase all course progress in this browser?
            <button onClick={() => { resetProgress(); setConfirmReset(false) }} className="text-rose-700 font-medium hover:underline min-h-0">Erase</button>
            <button onClick={() => setConfirmReset(false)} className="text-gray-600 hover:underline min-h-0">Cancel</button>
          </p>
        ) : (
          <button onClick={() => setConfirmReset(true)} className="text-gray-500 hover:underline min-h-0">Reset progress</button>
        )}
      </div>
    </div>
  )
}
