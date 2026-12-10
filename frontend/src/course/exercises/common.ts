import { useEffect, useState } from 'react'

export interface Answer { ready: boolean; correct: boolean }
export interface ExProps<E> { ex: E; locked: boolean; onAnswer: (a: Answer) => void }

export function shuffle<T>(xs: T[]): T[] {
  const a = xs.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Shuffled once per mount, so a re-asked item comes back in a new order. */
export function useShuffled<T>(xs: T[], keep = false) {
  const [order] = useState(() => (keep ? xs : shuffle(xs)))
  return order
}

/** Number keys 1–9 pick the matching button while the exercise is open. */
export function useNumberKeys(n: number, pick: (i: number) => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      const i = Number(e.key) - 1
      if (Number.isInteger(i) && i >= 0 && i < n) pick(i)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [n, pick, enabled])
}

export const chip = 'rounded-xl border-2 px-3 py-2.5 text-[15px] text-left transition-colors min-h-12 select-none'
export const chipIdle = 'border-gray-200 bg-surface hover:border-brand-300 active:bg-gray-50 text-gray-900'
