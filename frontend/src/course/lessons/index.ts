import type { Lesson } from '../types'
import { lesson as pbl1 } from './pb-l1'
import { lesson as pbl2 } from './pb-l2'
import { lesson as pbl3 } from './pb-l3'
import { lesson as pbl4 } from './pb-l4'
import { lesson as pbl5 } from './pb-l5'
import { lesson as u1l1 } from './u1-l1'
import { lesson as u1l2 } from './u1-l2'

/** Lessons with content. The rest of the outline is planned and shown as coming soon. */
export const LESSONS: Record<string, Lesson> = Object.fromEntries([pbl1, pbl2, pbl3, pbl4, pbl5, u1l1, u1l2].map(l => [l.id, l]))
