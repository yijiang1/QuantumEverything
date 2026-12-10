import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import LessonPlayer from '../course/LessonPlayer'
import { LESSONS } from '../course/lessons'
import { useProgress } from '../course/progress'
import { PATH, isUnlocked, lessonQueue, lessonTitle, reviewQueue } from '../course/sessions'

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-xl mx-auto text-center py-16 space-y-3">
      <Lock className="w-10 h-10 mx-auto text-gray-300" />
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      <div className="text-gray-600 space-y-3">{children}</div>
      <Link to="/course" className="inline-flex rounded-xl border-2 border-gray-300 font-semibold text-gray-800 px-5 min-h-12 items-center">Back to the path</Link>
    </div>
  )
}

export function CourseReview() {
  const progress = useProgress()
  const [anyway, setAnyway] = useState(false)
  // Build once per visit, so the queue doesn't change under the learner as answers are saved.
  const [items] = useState(() => reviewQueue(progress))
  const [extra, setExtra] = useState<ReturnType<typeof reviewQueue> | null>(null)
  const queue = anyway ? extra : items
  if (!queue || queue.length === 0) {
    const doneAny = Object.keys(progress.lessons).length > 0
    return (
      <Note title={doneAny ? 'Nothing to review right now' : 'Finish a lesson first'}>
        <p>{doneAny ? 'No mistakes are due and every concept you’ve learned is still fresh.' : 'Review brings back what you’ve missed and what you’re starting to forget.'}</p>
        {doneAny && <button onClick={() => { setExtra(reviewQueue(progress, true)); setAnyway(true) }} className="rounded-xl bg-brand-solid text-on-brand font-semibold px-5 min-h-12">Practise anyway</button>}
      </Note>
    )
  }
  return <LessonPlayer title="Review" items={queue} lessonId={null} />
}

export default function CourseLesson() {
  const { lessonId = '' } = useParams()
  // A fresh player for each lesson, so moving on to the next lesson starts a new queue.
  return <LessonRoute key={lessonId} lessonId={lessonId} />
}

function LessonRoute({ lessonId }: { lessonId: string }) {
  const progress = useProgress()
  const lesson = LESSONS[lessonId]
  const [items] = useState(() => (lesson ? lessonQueue(lesson, progress) : []))
  const i = PATH.findIndex(l => l.id === lessonId)
  if (i < 0) return <Note title="Lesson not found"><p>That lesson isn’t in the course.</p></Note>
  if (!lesson) return <Note title={PATH[i].title}><p>This lesson is planned but not written yet.</p></Note>
  if (!isUnlocked(lessonId, progress)) {
    return <Note title={lesson.title}><p>Finish “{PATH[i - 1].title}” to unlock this lesson.</p></Note>
  }
  const after = PATH[i + 1]
  return (
    <LessonPlayer
      title={lesson.title}
      items={items}
      lessonId={lessonId}
      buildsOn={lesson.buildsOn.map(lessonTitle).join(', ') || undefined}
      nextTo={after && LESSONS[after.id] ? { to: `/course/${after.id}`, label: `Next: ${after.title}` } : undefined}
    />
  )
}
