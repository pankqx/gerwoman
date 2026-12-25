import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import type { Card } from './srs'
import type { Level } from '@/content/types'

/** Everything the learner owns lives in one versioned object in localStorage. Nothing leaves the device. */

export const TRACKS = ['it', 'nursing', 'engineering', 'hospitality', 'office', 'student', 'other'] as const
export type Track = (typeof TRACKS)[number]

const profileSchema = z.object({
  name: z.string().max(60),
  track: z.enum(TRACKS),
  country: z.enum(['DE', 'CH']),
  goal: z.enum(['A1', 'A2', 'B1', 'B2']),
  start: z.enum(['A1', 'A2', 'B1', 'B2']),
  minutes: z.number().int().min(5).max(120),
  moveDate: z.string().max(10).optional(),
  hindi: z.boolean(),
})
export type Profile = z.infer<typeof profileSchema>

const cardSchema = z.object({
  id: z.string(),
  type: z.enum(['phrase', 'word']),
  front: z.string(),
  back: z.string(),
  ease: z.number(),
  interval: z.number(),
  reps: z.number(),
  due: z.number(),
  lapses: z.number(),
})

export const stateSchema = z.object({
  version: z.literal(1),
  profile: profileSchema.nullable(),
  /** lesson slug -> best score 0..1 */
  lessons: z.record(z.string(), z.number().min(0).max(1)),
  /** role-play / exam slug -> best score 0..1 */
  roleplays: z.record(z.string(), z.number().min(0).max(1)),
  exams: z.record(z.string(), z.number().min(0).max(1)),
  xp: z.number().int().min(0),
  /** ISO dates (YYYY-MM-DD) on which the learner studied */
  days: z.array(z.string()).max(4000),
  cards: z.array(cardSchema).max(20000),
  checklist: z.record(z.string(), z.boolean()),
  saved: z.array(z.string()).max(500),
  settings: z.object({
    theme: z.enum(['system', 'light', 'dark']),
    rate: z.number().min(0.5).max(1.3),
  }),
  /** XP earned per day (YYYY-MM-DD -> xp), for the daily goal ring. Optional so older backups still load. */
  log: z.record(z.string(), z.number().int().min(0)).optional(),
})
export type State = z.infer<typeof stateSchema>

const KEY = 'kommpass:v1'

export const emptyState = (): State => ({
  version: 1,
  profile: null,
  lessons: {},
  roleplays: {},
  exams: {},
  xp: 0,
  days: [],
  cards: [],
  checklist: {},
  saved: [],
  settings: { theme: 'system', rate: 0.95 },
})

let memory: State | null = null
const listeners = new Set<() => void>()

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function load(): State {
  if (memory) return memory
  const raw = storage()?.getItem(KEY)
  if (raw) {
    try {
      const parsed = stateSchema.safeParse(JSON.parse(raw))
      if (parsed.success) return (memory = parsed.data)
    } catch {
      /* fall through to a fresh state */
    }
  }
  return (memory = emptyState())
}

export function save(next: State) {
  memory = next
  try {
    storage()?.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l())
}

export function update(fn: (s: State) => State) {
  save(fn(load()))
}

export function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      memory = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(load()), () => select(emptyState()))
}

/** For tests and "erase my data". */
export function resetMemory() {
  memory = null
}

export function today(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Consecutive study days ending today (or yesterday, so the streak survives until tonight). */
export function streak(days: string[], now = new Date()): number {
  const set = new Set(days)
  const d = new Date(now)
  if (!set.has(today(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(today(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** Record activity: XP, today's date, optional new SRS cards (deduplicated by id). */
export function recordActivity(xp: number, cards: Card[] = []) {
  update((s) => {
    const have = new Set(s.cards.map((c) => c.id))
    return { ...withXp(s, xp), cards: [...s.cards, ...cards.filter((c) => !have.has(c.id))] }
  })
}

/** Adds XP, marks today as a study day and logs the XP against today. Pure: returns a new state. */
export function withXp(s: State, xp: number, now = new Date()): State {
  const gain = Math.max(0, Math.round(xp))
  const day = today(now)
  const log = { ...(s.log ?? {}) }
  log[day] = (log[day] ?? 0) + gain
  // keep the log small: the last 400 days are plenty
  const keys = Object.keys(log).sort()
  for (const k of keys.slice(0, Math.max(0, keys.length - 400))) delete log[k]
  return { ...s, xp: s.xp + gain, days: s.days.includes(day) ? s.days : [...s.days, day], log }
}

export function xpToday(s: State, now = new Date()): number {
  return s.log?.[today(now)] ?? 0
}

export function levelIndex(l: Level): number {
  return ['A1', 'A2', 'B1', 'B2'].indexOf(l)
}

export function exportJson(): string {
  return JSON.stringify(load(), null, 2)
}

export function importJson(text: string): { ok: true } | { ok: false; error: string } {
  try {
    const parsed = stateSchema.safeParse(JSON.parse(text))
    if (!parsed.success) return { ok: false, error: 'This file is not a Kommpass backup.' }
    save(parsed.data)
    return { ok: true }
  } catch {
    return { ok: false, error: 'This file could not be read as JSON.' }
  }
}
