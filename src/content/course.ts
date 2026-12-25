import type { Lesson, Level } from './types'
import { a1Lessons } from './lessons-a1'
import { a2Lessons } from './lessons-a2'
import { b1Lessons } from './lessons-b1'
import { b2Lessons } from './lessons-b2'

/** The whole course, in teaching order: A1 → A2 → B1 → B2. */
export const allLessons: Lesson[] = [...a1Lessons, ...a2Lessons, ...b1Lessons, ...b2Lessons]

const bySlug = new Map(allLessons.map((l) => [l.slug, l]))
export function lessonBySlug(slug: string): Lesson | undefined {
  return bySlug.get(slug)
}

export interface LevelInfo {
  id: Level
  name: string
  /** What the learner can do at the end of the level. */
  description: string
  /** CSS colour variable used for the level across the app. */
  color: string
  /** Text colour that reads on top of `color`. */
  onColor: string
}

export const levels: LevelInfo[] = [
  { id: 'A1', name: 'Arrive', description: 'Greet people, introduce yourself, shop, ask the way and fill in simple forms.', color: 'var(--yellow)', onColor: '#16140f' },
  { id: 'A2', name: 'Settle in', description: 'Handle the flat, the doctor, the bank and small talk with colleagues.', color: 'var(--red)', onColor: 'var(--on-accent)' },
  { id: 'B1', name: 'Work', description: 'Follow meetings, write work emails, explain problems and give your opinion.', color: 'var(--blue)', onColor: 'var(--on-accent)' },
  { id: 'B2', name: 'Thrive', description: 'Negotiate, present, argue a point and work confidently in German.', color: 'var(--green)', onColor: 'var(--on-accent)' },
]

export function levelInfo(level: Level): LevelInfo {
  return levels.find((l) => l.id === level) ?? levels[0]!
}

export function lessonsFor(level: Level): Lesson[] {
  return allLessons.filter((l) => l.level === level)
}

export interface Unit {
  name: string
  level: Level
  lessons: Lesson[]
}

/** Units of a level, in the order their first lesson appears. */
export function unitsFor(level: Level): Unit[] {
  const units: Unit[] = []
  for (const lesson of lessonsFor(level)) {
    let unit = units.find((u) => u.name === lesson.unit)
    if (!unit) units.push((unit = { name: lesson.unit, level, lessons: [] }))
    unit.lessons.push(lesson)
  }
  return units
}

/** Position of a lesson within the whole course (1-based), for display. */
export function lessonNumber(slug: string): number {
  return allLessons.findIndex((l) => l.slug === slug) + 1
}

/**
 * The lesson to do next: the first lesson not yet completed at or after the learner's start level,
 * then any earlier one they skipped. Undefined when everything is done.
 */
export function nextLesson(progress: Record<string, number>, start: Level = 'A1'): Lesson | undefined {
  const order: Level[] = ['A1', 'A2', 'B1', 'B2']
  const from = order.indexOf(start)
  const fresh = (l: Lesson) => progress[l.slug] === undefined
  return allLessons.find((l) => order.indexOf(l.level) >= from && fresh(l)) ?? allLessons.find(fresh)
}

/** Share of a level's lessons completed (0..1). */
export function levelProgress(level: Level, progress: Record<string, number>): number {
  const list = lessonsFor(level)
  if (!list.length) return 0
  return list.filter((l) => progress[l.slug] !== undefined).length / list.length
}

export function lessonAfter(slug: string): Lesson | undefined {
  const i = allLessons.findIndex((l) => l.slug === slug)
  return i >= 0 ? allLessons[i + 1] : undefined
}
