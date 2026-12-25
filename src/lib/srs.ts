/** Spaced repetition (SM-2 style, simplified). Grades: 0 again, 1 hard, 2 good, 3 easy. */
export interface Card {
  id: string
  /** 'phrase' cards come from lessons, 'word' cards from decks. */
  type: 'phrase' | 'word'
  front: string
  back: string
  ease: number
  interval: number
  reps: number
  due: number
  lapses: number
}

export type Grade = 0 | 1 | 2 | 3
const DAY = 86_400_000

export function newCard(id: string, type: Card['type'], front: string, back: string, now = Date.now()): Card {
  return { id, type, front, back, ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0 }
}

export function review(card: Card, grade: Grade, now = Date.now()): Card {
  const c = { ...card }
  if (grade === 0) {
    c.reps = 0
    c.lapses += 1
    c.interval = 0
    c.ease = Math.max(1.3, c.ease - 0.2)
    c.due = now + 10 * 60_000
    return c
  }
  c.ease = Math.max(1.3, c.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0))
  if (c.reps === 0) c.interval = grade === 3 ? 4 : grade === 1 ? 1 : 1
  else if (c.reps === 1) c.interval = grade === 3 ? 7 : grade === 1 ? 3 : 4
  else c.interval = Math.round(c.interval * (grade === 1 ? 1.2 : grade === 3 ? c.ease * 1.3 : c.ease))
  c.reps += 1
  c.due = now + c.interval * DAY
  return c
}

export function dueCards(cards: Card[], now = Date.now()): Card[] {
  return cards.filter((c) => c.due <= now).sort((a, b) => a.due - b.due)
}
