import { Atom, BookOpenCheck, Clock, Crown, Flame, Map, RotateCcw, Sigma, Sparkles, Star, Trophy, Wrench, Zap } from 'lucide-react'
import type { BadgeIcon } from './achievements'

const ICONS: Record<BadgeIcon, typeof Star> = {
  spark: Sparkles, star: Star, flame: Flame, clock: Clock, review: RotateCcw, mend: Wrench, unit: BookOpenCheck,
  crown: Crown, math: Sigma, physics: Atom, section: Map, xp: Zap, trophy: Trophy,
}

const COLORS: Record<BadgeIcon, string> = {
  spark: 'bg-amber-100 text-amber-700 border-amber-400', star: 'bg-amber-100 text-amber-700 border-amber-400',
  flame: 'bg-orange-100 text-orange-700 border-orange-400', clock: 'bg-emerald-100 text-emerald-700 border-emerald-400',
  review: 'bg-brand-50 text-brand-700 border-brand-400', mend: 'bg-brand-50 text-brand-700 border-brand-400',
  unit: 'bg-emerald-100 text-emerald-700 border-emerald-400', crown: 'bg-yellow-100 text-yellow-700 border-yellow-400',
  math: 'bg-cyan-100 text-cyan-700 border-cyan-400', physics: 'bg-violet-100 text-violet-700 border-violet-400',
  section: 'bg-indigo-100 text-indigo-700 border-indigo-400', xp: 'bg-amber-100 text-amber-700 border-amber-400',
  trophy: 'bg-yellow-100 text-yellow-700 border-yellow-400',
}

/** A round medal with the badge's icon, grey until earned. */
export function BadgeMedal({ icon, earned, size = 'md' }: { icon: BadgeIcon; earned: boolean; size?: 'md' | 'lg' }) {
  const Icon = ICONS[icon]
  const dim = size === 'lg' ? 'w-14 h-14' : 'w-11 h-11'
  return (
    <span className={`${dim} shrink-0 rounded-full border-b-4 flex items-center justify-center ${earned ? COLORS[icon] : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
      <Icon className={size === 'lg' ? 'w-7 h-7' : 'w-5 h-5'} />
    </span>
  )
}
