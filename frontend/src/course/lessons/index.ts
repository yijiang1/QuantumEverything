import type { Lesson } from '../types'
import { lesson as u1l1 } from './u1-l1'
import { lesson as u1l2 } from './u1-l2'

/** Lessons with content. The rest of the outline is planned and shown as coming soon. */
export const LESSONS: Record<string, Lesson> = Object.fromEntries([u1l1, u1l2].map(l => [l.id, l]))
