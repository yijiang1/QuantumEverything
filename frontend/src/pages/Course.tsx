import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, BookOpenCheck, Check, ChevronDown, Coffee, Crown, ExternalLink, Flame, Gamepad2, Lock, RotateCcw, Star, Zap } from 'lucide-react'
import { OUTLINE } from '../course/outline'
import { LESSONS } from '../course/lessons'
import { CONCEPTS } from '../course/concepts'
import { BOX_DAYS, GOAL_MINUTES, MASTERED, addDays, dueMistakes, resetProgress, setGoal, streakNow, strength, today, useProgress, type Progress } from '../course/progress'
import { CORE_LESSONS, CORE_UNITS, MINUTES_PER_LESSON, OPTIONAL_LESSONS, TRACKS, courseStats, unitLabel, planLength, trackTotals, unitProgress, type CourseStats, type UnitState } from '../course/tracker'
import { badgeProgress } from '../course/achievements'
import { BadgeMedal } from '../course/BadgeView'
import { isUnlocked, nextLesson } from '../course/sessions'
import type { ConceptId, Track, UnitPlan } from '../course/types'
import { loadData, useData, type LearnResource } from '../lib/data'
import { LEVELS } from './Learn'


function when(day: string) {
  if (day === addDays(today(), 1)) return 'tomorrow'
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

function Stats({ p }: { p: Progress }) {
  const streak = streakNow(p)
  const todayMin = p.minutes[today()] ?? 0
  const pct = Math.min(100, (todayMin / p.goal) * 100)
  return (
    <div className="grid grid-cols-3 gap-3 *:min-w-0">
      <div className="rounded-xl border border-gray-200 bg-surface p-3">
        <div className={`flex items-center gap-1.5 text-2xl font-bold tabular-nums ${streak ? 'text-orange-600' : 'text-gray-400'}`}><Flame className="w-6 h-6" />{streak}</div>
        <div className="text-xs text-gray-500">{streak === 1 ? 'day streak' : 'days streak'}{streak > 0 && p.streak.last !== today() ? ', keep it today' : ''}</div>
        {(p.streak.freezes > 0 || p.streak.best > streak) && (
          <div className="text-xs text-gray-500 mt-1 space-y-0.5">
            {p.streak.freezes > 0 && <div className="flex items-center gap-1" title="A rest day covers a missed day. You earn one for every 7 days in a row, up to 2."><Coffee className="w-3.5 h-3.5 text-orange-600" />{p.streak.freezes} rest {p.streak.freezes === 1 ? 'day' : 'days'} saved</div>}
            {p.streak.best > streak && <div>Best: {p.streak.best} days</div>}
          </div>
        )}
      </div>
      <div className="rounded-xl border border-gray-200 bg-surface p-3">
        <div className="flex items-center gap-1.5 text-2xl font-bold tabular-nums text-amber-600"><Zap className="w-6 h-6" />{p.xp}</div>
        <div className="text-xs text-gray-500">total XP</div>
      </div>
      <div className="rounded-xl border border-gray-200 bg-surface p-3 space-y-1.5">
        <div className="flex items-baseline justify-between gap-1">
          <span className="text-sm font-medium text-gray-900 tabular-nums">{Math.min(todayMin, p.goal)}/{p.goal} min</span>
          <select value={p.goal} onChange={e => setGoal(Number(e.target.value))} aria-label="Daily goal in minutes" className="bg-transparent text-xs text-gray-500 min-h-0">
            {GOAL_MINUTES.map(g => <option key={g} value={g}>{g} min a day</option>)}
          </select>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} /></div>
        <div className="text-xs text-gray-500">{pct >= 100 ? 'Goal met today' : 'today’s goal'}</div>
      </div>
    </div>
  )
}

const CELL: Record<UnitState, string> = {
  new: 'bg-transparent',
  started: 'opacity-50',
  complete: '',
  mastered: '',
}

function when2(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

/** Where the learner stands on the whole path: percent done, the three tracks, a map of
 *  every unit, and how long the rest takes at their daily goal. */
function ProgressCard({ p, stats, onPick }: { p: Progress; stats: CourseStats; onPick: (unitId: string) => void }) {
  const whole = planLength()
  const started = stats.lessonsDone > 0
  return (
    <section className="rounded-xl border border-gray-200 bg-surface p-4 space-y-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <div className="text-3xl font-bold text-gray-900 tabular-nums">{stats.percent}%</div>
          <div className="text-xs text-gray-500">of the path done</div>
        </div>
        <div className="text-sm text-gray-700 space-y-0.5">
          <div><span className="font-semibold tabular-nums">{stats.lessonsDone}</span> of {stats.lessons} lessons · <span className="font-semibold tabular-nums">{stats.unitsComplete}</span> of {stats.unitCount} units done · <span className="font-semibold tabular-nums">{stats.unitsMastered}</span> mastered</div>
          <div className="text-gray-500">
            {started
              ? `About ${stats.daysLeft} days left at ${p.goal} minutes a day, so you’d finish around ${when2(stats.finishDate)}.`
              : `The whole path is ${CORE_LESSONS} lessons of about ${MINUTES_PER_LESSON} minutes: roughly ${whole.weeks} weeks, or ${whole.months} months, at one lesson a day.`}
          </div>
        </div>
      </div>
      <div className="h-3 rounded-full bg-gray-100 overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.max(stats.percent, stats.lessonsDone ? 1 : 0)}%` }} /></div>

      <div className="grid sm:grid-cols-3 gap-3">
        {(Object.keys(TRACKS) as Track[]).map(t => {
          const x = stats.tracks[t]
          return (
            <div key={t} className="space-y-1">
              <div className="flex justify-between text-sm"><span className="font-medium text-gray-800">{TRACKS[t].label}</span><span className="text-gray-500 tabular-nums">{x.lessonsDone}/{x.lessons}</span></div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden"><div className={`h-full rounded-full ${TRACKS[t].bar}`} style={{ width: `${(x.lessonsDone / x.lessons) * 100}%` }} /></div>
              <div className="text-xs text-gray-500">{x.unitsDone} of {x.units} units</div>
            </div>
          )
        })}
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Course map</h3>
        <div className="space-y-1.5">
          {stats.sections.map(({ section }, si) => (
            <div key={section.id} className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-xs text-gray-500 truncate" title={section.title}>Part {si + 1}</span>
              <div className="flex flex-wrap gap-1">
                {stats.units.filter(u => u.section.id === section.id).map(u => (
                  <button
                    key={u.unit.id}
                    onClick={() => onPick(u.unit.id)}
                    title={`${unitLabel(u.n)}: ${u.unit.title} (${TRACKS[u.unit.track].short}) · ${u.done}/${u.total} lessons${u.state === 'mastered' ? ' · mastered' : ''}`}
                    aria-label={`${unitLabel(u.n)}, ${u.unit.title}, ${u.state === 'new' ? 'not started' : u.state === 'started' ? `${u.done} of ${u.total} lessons done` : u.state}`}
                    className={`w-6 h-6 min-h-0 rounded border-2 flex items-center justify-center ${u.state === 'new' ? `bg-transparent ${TRACKS[u.unit.track].ring}` : `${TRACKS[u.unit.track].cell} ${CELL[u.state]}`}`}
                  >
                    {u.state === 'mastered' && <Crown className="w-3.5 h-3.5 text-white" />}
                    {u.state === 'complete' && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          {(Object.keys(TRACKS) as Track[]).map(t => <span key={t} className="flex items-center gap-1"><span className={`w-3 h-3 rounded-sm border ${TRACKS[t].cell}`} />{TRACKS[t].short}</span>)}
          <span>Faded: started</span>
          <span className="flex items-center gap-1"><Check className="w-3 h-3" />done</span>
          <span className="flex items-center gap-1"><Crown className="w-3 h-3" />mastered: done, and every missed question reviewed until it stuck</span>
        </div>
      </div>
    </section>
  )
}

function Achievements({ p, stats }: { p: Progress; stats: CourseStats }) {
  const [all, setAll] = useState(false)
  const list = badgeProgress(p, stats)
  const earned = list.filter(b => b.earned)
  // Earned first, then the closest to being earned.
  const sorted = [...list].sort((a, b) => (a.earned ? 0 : 1) - (b.earned ? 0 : 1) || b.now / b.target - a.now / a.target)
  const shown = all ? sorted : sorted.slice(0, 6)
  return (
    <section className="rounded-xl border border-gray-200 bg-surface p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Award className="w-5 h-5 text-amber-600" />
        <h2 className="font-semibold text-gray-900 flex-1">Badges</h2>
        <span className="text-sm text-gray-500 tabular-nums">{earned.length} of {list.length}</span>
      </div>
      <ul className="grid sm:grid-cols-2 gap-3">
        {shown.map(({ badge, now, target, earned: on }) => (
          <li key={badge.id} className="flex items-center gap-3 min-w-0">
            <BadgeMedal icon={badge.icon} earned={!!on} />
            <span className="min-w-0 flex-1">
              <span className={`block text-sm font-medium ${on ? 'text-gray-900' : 'text-gray-600'}`}>{badge.title}</span>
              <span className="block text-xs text-gray-500">{badge.blurb}</span>
              {on ? (
                <span className="block text-xs text-emerald-700">{on === 'now' ? 'Earned' : `Earned ${new Date(on + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`}</span>
              ) : target > 1 ? (
                <span className="flex items-center gap-2 mt-0.5">
                  <span className="h-1.5 flex-1 max-w-[8rem] rounded-full bg-gray-100 overflow-hidden"><span className="block h-full bg-amber-400 rounded-full" style={{ width: `${(now / target) * 100}%` }} /></span>
                  <span className="text-xs text-gray-500 tabular-nums">{now.toLocaleString()}/{target.toLocaleString()}{badge.unit ? ` ${badge.unit}` : ''}</span>
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      {list.length > 6 && (
        <button onClick={() => setAll(!all)} className="text-sm text-brand-700 hover:underline min-h-0">{all ? 'Show fewer' : `Show all ${list.length} badges`}</button>
      )}
    </section>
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
          {done ? `Done · best ${done.best}% · tap to practise` : current ? `Start here · about ${MINUTES_PER_LESSON} minutes` : written ? 'Locked: finish the lesson before' : 'Coming soon'}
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

function Unit({ unit, n, p, nextId, resources, startOpen, focus }: { unit: UnitPlan; n: number; p: Progress; nextId?: string; resources: Map<string, LearnResource>; startOpen: boolean; focus: { id: string; at: number } | null }) {
  const [open, setOpen] = useState(startOpen)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focus?.id !== unit.id) return
    setOpen(true)
    ref.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [focus, unit.id])
  const { done, open: pile, state } = unitProgress(p, unit)
  const written = unit.lessons.filter(l => LESSONS[l.id]).length
  const track = TRACKS[unit.track]
  return (
    <div ref={ref} id={`unit-${unit.id}`} className="rounded-xl border border-gray-200 bg-surface scroll-mt-20">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full text-left p-4 flex items-start gap-3">
        <span className="flex flex-col items-center gap-1 shrink-0">
          <span className={`text-xs font-semibold rounded-md px-2 py-1 tabular-nums ${unit.optional ? 'bg-amber-100 text-amber-800' : track.chip}`}>{unitLabel(n)}</span>
          {unit.track !== 'quantum' && <span className="text-[11px] font-medium text-gray-500">{track.short}</span>}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-gray-900">
            {unit.title}
            {state === 'mastered' && <Crown className="inline w-4 h-4 ml-1.5 -mt-0.5 text-yellow-600" aria-label="Mastered" />}
            {state === 'complete' && <Check className="inline w-4 h-4 ml-1.5 -mt-0.5 text-emerald-600" aria-label="Done" />}
          </span>
          <span className="block text-sm text-gray-600">{unit.summary}</span>
          {unit.optional && <span className="block text-sm text-amber-800 mt-0.5">Optional: skip it if you know the basics. Unit 1 is open either way.</span>}
          <span className="block text-xs text-gray-500 mt-1">
            {unit.lessons.length} lessons · about {unit.lessons.length * MINUTES_PER_LESSON} minutes{done ? ` · ${done} done` : ''}{written ? '' : ' · planned'}
            {state === 'complete' && pile > 0 ? ` · review ${pile} missed ${pile === 1 ? 'question' : 'questions'} to master it` : ''}
            {state === 'mastered' ? ' · mastered' : ''}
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
            {unit.extra && unit.extra.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{unit.resources.length ? 'More free material' : 'Go deeper'}</h4>
                <ul className="space-y-1">
                  {unit.extra.map(x => (
                    <li key={x.url}>
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline inline-flex items-start gap-1">{x.label}<ExternalLink className="w-3 h-3 mt-1 shrink-0 text-gray-400" /></a>
                    </li>
                  ))}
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
  const [focus, setFocus] = useState<{ id: string; at: number } | null>(null)
  const stats = courseStats(p)
  const whole = planLength()
  const math = trackTotals('math')
  const physics = trackTotals('physics')
  let unitNo = 0

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Quantum path</h1>
        <p className="text-gray-600 max-w-2xl">
          A course in {MINUTES_PER_LESSON}-minute lessons, one a day, from your first qubit to today’s research. Every lesson mixes short ideas with practice, brings back what came before, and saves your mistakes for review.
        </p>
        <p className="text-sm text-gray-500 max-w-2xl">
          {CORE_LESSONS} lessons in {CORE_UNITS} units, about {whole.months} months at {MINUTES_PER_LESSON} minutes a day. It opens with a {OPTIONAL_LESSONS}-lesson picture book, all pictures and toys and no math, which you can skip if you know the basics. The math ({math.units} units) and physics ({physics.units} units) come just before the quantum units that need them, so no background is assumed beyond school algebra.
        </p>
        {next && LESSONS[next.id] && (
          <Link to={`/course/${next.id}`} className="inline-flex items-center gap-2 rounded-xl bg-brand-solid hover:bg-brand-solid-hover text-on-brand font-semibold px-5 min-h-12">
            <BookOpenCheck className="w-5 h-5" />{Object.keys(p.lessons).length ? 'Continue' : 'Start'}: {next.title}
          </Link>
        )}
      </div>

      <Stats p={p} />
      <ProgressCard p={p} stats={stats} onPick={id => setFocus({ id, at: Date.now() })} />
      <ReviewCard p={p} />
      <Achievements p={p} stats={stats} />

      {OUTLINE.map((section, si) => (
        <section key={section.id} className="space-y-3">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="text-lg font-semibold text-gray-900"><span className="text-gray-400 font-normal">Part {si + 1} · </span>{section.title}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{LEVELS[section.level].label}</span>
              <span className="text-xs text-gray-500">{(() => { const n = section.units.reduce((k, u) => k + u.lessons.length, 0); const w = planLength(n); return `${n} lessons · about ${w.weeks} weeks` })()}</span>
            </div>
            <p className="text-sm text-gray-500">{section.summary}</p>
          </div>
          <div className="space-y-2">
            {section.units.map(unit => {
              if (!unit.optional) unitNo += 1
              return <Unit key={unit.id} unit={unit} n={unitNo} p={p} nextId={next?.id} resources={resources} focus={focus} startOpen={unit.lessons.some(l => l.id === next?.id) || (unitNo === 1 && !next)} />
            })}
          </div>
        </section>
      ))}

      <div className="text-xs text-gray-500 space-y-2 border-t border-gray-200 pt-4">
        <p>Your progress, streak, badges and review pile are saved in this browser only. Nothing is sent anywhere, so a different browser or device starts fresh.</p>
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
