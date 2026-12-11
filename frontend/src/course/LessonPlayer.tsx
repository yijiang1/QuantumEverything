import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Coffee, Flame, RotateCcw, X, Zap } from 'lucide-react'
import { isExercise, type Exercise, type Step } from './types'
import { Art } from './art'
import { Toy } from './toys'
import { dueMistakes, finishSession, recordAnswer, useProgress, today } from './progress'
import { awardBadges, type Badge } from './achievements'
import { BadgeMedal } from './BadgeView'
import type { Answer } from './exercises/common'
import Choice from './exercises/Choice'
import Fill from './exercises/Fill'
import Match from './exercises/Match'
import Order from './exercises/Order'
import Circuit from './exercises/Circuit'
import CoinLab from './exercises/CoinLab'

export interface QueueItem {
  step: Step
  lessonId: string
  firstTry: boolean
  /** Small label above the prompt, e.g. "From your review pile". */
  tag?: string
}

const MAX_TRIES = 3

function ExerciseView({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (a: Answer) => void }) {
  switch (ex.kind) {
    case 'choice': return <Choice ex={ex} locked={locked} onAnswer={onAnswer} />
    case 'fill': return <Fill ex={ex} locked={locked} onAnswer={onAnswer} />
    case 'match': return <Match ex={ex} locked={locked} onAnswer={onAnswer} />
    case 'order': return <Order ex={ex} locked={locked} onAnswer={onAnswer} />
    case 'circuit': return <Circuit ex={ex} locked={locked} onAnswer={onAnswer} />
    case 'lab': return <CoinLab ex={ex} locked={locked} onAnswer={onAnswer} />
  }
}

function Formula({ text }: { text: string }) {
  return <p className="my-3 text-center text-xl text-gray-900 tabular-nums tracking-wide">{text}</p>
}

const PRAISE = ['Nice!', 'Right!', 'That’s it.', 'Correct.', 'Well done.']

export default function LessonPlayer({ title, items, lessonId, buildsOn, nextTo }: {
  title: string
  items: QueueItem[]
  /** null for a review session */
  lessonId: string | null
  buildsOn?: string
  nextTo?: { to: string; label: string }
}) {
  const [queue, setQueue] = useState(items)
  const [pos, setPos] = useState(0)
  const [answer, setAnswer] = useState<Answer>({ ready: false, correct: false })
  const [checked, setChecked] = useState(false)
  const [quitting, setQuitting] = useState(false)
  const [firstRight, setFirstRight] = useState(0)
  const [missed, setMissed] = useState(0)
  const [result, setResult] = useState<{ xp: number; accuracy: number; streak: number; extended: boolean; minutes: number; usedFreezes: number; earnedFreeze: boolean; badges: Badge[] } | null>(null)
  const started = useRef(Date.now())
  const tries = useRef(new Map<string, number>())
  const progress = useProgress()
  const exerciseCount = useMemo(() => items.filter(i => isExercise(i.step)).length, [items])
  const [played, setPlayed] = useState(0)

  const item = queue[pos]
  const step = item?.step
  // A teaching page or a toy: nothing to check, just Continue (a toy once it has been played with).
  const isTeach = !!step && !isExercise(step)
  const canGoOn = !!step && (step.kind !== 'play' || played >= step.goal)
  const key = item && step && isExercise(step) ? `${item.lessonId}:${step.id}` : ''

  const onAnswer = useCallback((a: Answer) => setAnswer(a), [])

  const check = useCallback(() => {
    if (!item || !step || !isExercise(step) || !answer.ready || checked) return
    setChecked(true)
    recordAnswer(key, step.concepts, answer.correct, { firstTry: item.firstTry, review: lessonId === null })
    if (item.firstTry) {
      if (answer.correct) setFirstRight(n => n + 1)
      else setMissed(n => n + 1)
    }
    if (!answer.correct) {
      const n = (tries.current.get(key) ?? 1) + 1
      tries.current.set(key, n)
      if (n <= MAX_TRIES) setQueue(q => [...q, { ...item, firstTry: false, tag: 'Try this one again' }])
    }
  }, [item, step, answer, checked, key, lessonId])

  const next = useCallback(() => {
    if (pos + 1 < queue.length) {
      setPos(pos + 1)
      setPlayed(0)
      setChecked(false)
      setAnswer({ ready: false, correct: false })
      return
    }
    const accuracy = exerciseCount ? Math.round((firstRight / exerciseCount) * 100) : 100
    const replay = lessonId !== null && !!progress.lessons[lessonId]
    const xp = lessonId === null ? 10 : replay ? 5 : 10 + (accuracy === 100 ? 5 : 0)
    // Time on task, in whole minutes, capped so a tab left open doesn't count as study.
    const minutes = Math.min(15, Math.max(1, Math.round((Date.now() - started.current) / 60_000)))
    const r = finishSession(lessonId, xp, accuracy, minutes)
    setResult({ xp, accuracy, minutes, ...r, badges: awardBadges() })
  }, [pos, queue.length, exerciseCount, firstRight, lessonId, progress.lessons])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || quitting || result) return
      if (e.target instanceof HTMLButtonElement) return
      e.preventDefault()
      if ((isTeach && canGoOn) || checked) next()
      else check()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [isTeach, canGoOn, checked, check, next, quitting, result])

  if (result) {
    const todayMin = progress.minutes[today()] ?? 0
    const pile = dueMistakes(progress).length
    return (
      <div className="max-w-xl mx-auto text-center space-y-6 py-6 animate-fade-up">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center"><Check className="w-9 h-9" /></div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{lessonId ? 'Lesson complete' : 'Review complete'}</h1>
          <p className="text-gray-500">{title}</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-gray-200 bg-surface p-3"><div className="text-2xl font-bold text-amber-600 tabular-nums">+{result.xp}</div><div className="text-xs text-gray-500">XP</div></div>
          <div className="rounded-xl border border-gray-200 bg-surface p-3"><div className="text-2xl font-bold text-gray-900 tabular-nums">{result.accuracy}%</div><div className="text-xs text-gray-500">right first time</div></div>
          <div className="rounded-xl border border-gray-200 bg-surface p-3"><div className="text-2xl font-bold text-orange-600 tabular-nums flex items-center justify-center gap-1"><Flame className="w-5 h-5" />{result.streak}</div><div className="text-xs text-gray-500">{result.extended ? 'day streak, +1 today' : 'day streak'}</div></div>
        </div>
        <div className="text-left space-y-1">
          <div className="flex justify-between text-sm"><span className="text-gray-700">{todayMin >= progress.goal ? 'Today’s goal met' : 'Today’s goal'}</span><span className="tabular-nums text-gray-500">{Math.min(todayMin, progress.goal)} / {progress.goal} minutes</span></div>
          <div className="h-3 rounded-full bg-gray-100 overflow-hidden"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(100, (todayMin / progress.goal) * 100)}%` }} /></div>
        </div>
        {(result.usedFreezes > 0 || result.earnedFreeze) && (
          <p className="text-sm text-gray-600 flex items-center justify-center gap-2">
            <Coffee className="w-4 h-4 text-orange-600 shrink-0" />
            {result.usedFreezes > 0
              ? `A saved rest day covered ${result.usedFreezes === 1 ? 'the day' : `the ${result.usedFreezes} days`} you missed, so your streak is safe.`
              : 'A week in a row! You earned a rest day: miss a day and it keeps your streak going.'}
          </p>
        )}
        {result.badges.length > 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3 text-left">
            <h2 className="font-semibold text-gray-900 text-center">{result.badges.length === 1 ? 'New badge' : `${result.badges.length} new badges`}</h2>
            <ul className="space-y-2">
              {result.badges.map(b => (
                <li key={b.id} className="flex items-center gap-3"><BadgeMedal icon={b.icon} earned /><span><span className="block font-medium text-gray-900">{b.title}</span><span className="block text-xs text-gray-600">{b.blurb}</span></span></li>
              ))}
            </ul>
          </div>
        )}
        {missed > 0 && (
          <p className="text-sm text-gray-600">
            {missed === 1 ? 'One question you missed is' : `${missed} questions you missed are`} in your review pile. They’ll come back today, then after 1, 3, 7, 14 and 30 days until they stick.
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          {nextTo && <Link to={nextTo.to} className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover text-on-brand font-semibold px-5 min-h-12 flex items-center justify-center">{nextTo.label}</Link>}
          {pile > 0 && <Link to="/course/review" className="rounded-xl border-2 border-gray-300 font-semibold text-gray-800 px-5 min-h-12 flex items-center justify-center gap-2"><RotateCcw className="w-4 h-4" />Review {pile} {pile === 1 ? 'mistake' : 'mistakes'}</Link>}
          <Link to="/course" className="rounded-xl border-2 border-gray-300 font-semibold text-gray-800 px-5 min-h-12 flex items-center justify-center">Back to the path</Link>
        </div>
      </div>
    )
  }

  if (!item || !step) return null
  const frac = pos / queue.length
  const praise = PRAISE[(pos * 7) % PRAISE.length]

  return (
    <div className="max-w-2xl mx-auto pb-40">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setQuitting(true)} aria-label="Quit" className="w-11 h-11 -ml-2 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"><X className="w-6 h-6" /></button>
        <div className="flex-1 h-3 rounded-full bg-gray-200 overflow-hidden" role="progressbar" aria-valuenow={Math.round(frac * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson progress">
          <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${Math.max(frac * 100, 3)}%` }} />
        </div>
        <span className="flex items-center gap-1 text-sm text-amber-600 tabular-nums" title="XP so far"><Zap className="w-4 h-4" />{progress.xp}</span>
      </div>

      {quitting && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-surface p-4 space-y-3">
          <p className="text-gray-900 font-medium">Leave this lesson?</p>
          <p className="text-sm text-gray-600">Answers so far are saved to your review pile, but the lesson won’t count as finished.</p>
          <div className="flex gap-2">
            <button onClick={() => setQuitting(false)} className="rounded-xl bg-brand-solid text-on-brand font-semibold px-4 min-h-11">Keep going</button>
            <Link to="/course" className="rounded-xl border-2 border-gray-300 text-gray-800 font-semibold px-4 min-h-11 flex items-center">Leave</Link>
          </div>
        </div>
      )}

      <div key={pos} className="space-y-5 animate-fade-up">
        {pos === 0 && buildsOn && <p className="text-xs text-gray-500">Builds on: {buildsOn}</p>}
        {(item.tag || (isExercise(step) && step.recall)) && (
          <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
            {item.tag ?? (isExercise(step) ? step.recall : '')}
          </span>
        )}
        {step.kind === 'teach' && step.art ? (
          // A picture-book page: a big picture and a line or two of large, friendly text.
          <div className="rounded-3xl bg-amber-50 border border-amber-200 px-5 py-6 sm:px-8 text-center space-y-4">
            <Art name={step.art} label={step.title} className="w-full max-w-sm mx-auto h-48 sm:h-56" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{step.title}</h2>
            {step.lines.map((l, i) => <p key={i} className="text-xl leading-relaxed text-gray-800">{l}</p>)}
          </div>
        ) : step.kind === 'teach' ? (
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-gray-900">{step.title}</h2>
            {step.lines.map((l, i) => l.startsWith('=') ? <Formula key={i} text={l.slice(1).trim()} /> : <p key={i} className="text-[17px] leading-relaxed text-gray-700">{l}</p>)}
          </div>
        ) : step.kind === 'play' ? (
          <div className="rounded-3xl bg-cyan-50 border border-cyan-200 px-5 py-6 sm:px-8 space-y-4">
            <div className="text-center space-y-2">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-cyan-700">Play</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{step.title}</h2>
              {step.lines.map((l, i) => <p key={i} className="text-lg text-gray-800">{l}</p>)}
            </div>
            <Toy play={step} onPlay={setPlayed} />
          </div>
        ) : (
          <>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{step.prompt}</h2>
            <ExerciseView ex={step} locked={checked} onAnswer={onAnswer} />
          </>
        )}
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-10 border-t-2 ${checked ? (answer.correct ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200') : 'bg-surface border-gray-200'}`}>
        <div className="max-w-2xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center gap-3" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          <div className="flex-1 min-w-0" aria-live="polite">
            {step.kind === 'play' && (
              <p className={`font-semibold ${canGoOn ? 'text-emerald-700' : 'text-gray-500'}`}>{canGoOn ? step.done : step.goal > 1 ? `Have a go: ${Math.min(played, step.goal)} of ${step.goal}` : 'Have a go'}</p>
            )}
            {checked && isExercise(step) && (
              <>
                <p className={`font-bold ${answer.correct ? 'text-emerald-700' : 'text-rose-700'}`}>{answer.correct ? praise : 'Not quite.'}</p>
                <p className={`text-sm ${answer.correct ? 'text-emerald-900' : 'text-rose-900'}`}>{step.explain}</p>
              </>
            )}
          </div>
          {isTeach || checked ? (
            <button onClick={next} disabled={isTeach && !canGoOn} className={`rounded-xl font-semibold px-8 min-h-12 text-on-brand disabled:bg-gray-200 disabled:text-gray-400 ${checked && !answer.correct ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}>Continue</button>
          ) : (
            <button onClick={check} disabled={!answer.ready} className="rounded-xl font-semibold px-8 min-h-12 bg-emerald-600 hover:bg-emerald-700 text-on-brand disabled:bg-gray-200 disabled:text-gray-400">Check</button>
          )}
        </div>
      </div>
    </div>
  )
}
