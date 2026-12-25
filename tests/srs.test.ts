import { describe, expect, it } from 'vitest'
import { dueCards, newCard, review } from '@/lib/srs'

const DAY = 86_400_000
const t0 = Date.UTC(2026, 11, 25)

describe('srs', () => {
  it('new cards are due immediately', () => {
    const c = newCard('a', 'word', 'der Bahnhof', 'station', t0)
    expect(dueCards([c], t0)).toHaveLength(1)
  })

  it('good answers grow the interval: 1, 4, then × ease', () => {
    let c = newCard('a', 'word', 'x', 'y', t0)
    c = review(c, 2, t0)
    expect(c.interval).toBe(1)
    c = review(c, 2, t0)
    expect(c.interval).toBe(4)
    c = review(c, 2, t0)
    expect(c.interval).toBe(10)
    expect(c.due).toBe(t0 + 10 * DAY)
  })

  it('easy jumps further and raises ease; hard lowers it', () => {
    const c = newCard('a', 'word', 'x', 'y', t0)
    expect(review(c, 3, t0).interval).toBe(4)
    expect(review(c, 3, t0).ease).toBeCloseTo(2.65)
    expect(review(c, 1, t0).ease).toBeCloseTo(2.35)
  })

  it('again resets, counts a lapse and comes back in 10 minutes', () => {
    let c = newCard('a', 'word', 'x', 'y', t0)
    c = review(review(c, 2, t0), 2, t0)
    c = review(c, 0, t0)
    expect(c.reps).toBe(0)
    expect(c.lapses).toBe(1)
    expect(c.due).toBe(t0 + 10 * 60_000)
  })

  it('ease never drops below 1.3', () => {
    let c = newCard('a', 'word', 'x', 'y', t0)
    for (let i = 0; i < 20; i++) c = review(c, 0, t0)
    expect(c.ease).toBe(1.3)
  })

  it('dueCards returns only due cards, oldest first', () => {
    const a = { ...newCard('a', 'word', 'x', 'y'), due: t0 - 2 * DAY }
    const b = { ...newCard('b', 'word', 'x', 'y'), due: t0 - DAY }
    const c = { ...newCard('c', 'word', 'x', 'y'), due: t0 + DAY }
    expect(dueCards([b, c, a], t0).map((x) => x.id)).toEqual(['a', 'b'])
  })
})
