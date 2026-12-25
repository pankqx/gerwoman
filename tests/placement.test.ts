import { describe, expect, it } from 'vitest'
import { durationLabel, estimatePlan, levelScores, placeLevel, placementExercises, placementQuestions } from '@/modules/onboarding/placement'

const ORDER = ['A1', 'A2', 'B1', 'B2'] as const
const all = (v: boolean) => placementQuestions.map(() => v)
const upTo = (level: (typeof ORDER)[number]) => placementQuestions.map((q) => ORDER.indexOf(q.level) <= ORDER.indexOf(level))

describe('placement questions', () => {
  it('has 12 questions, three per level, in level order', () => {
    expect(placementQuestions).toHaveLength(12)
    for (const l of ORDER) expect(placementQuestions.filter((q) => q.level === l)).toHaveLength(3)
    const idx = placementQuestions.map((q) => ORDER.indexOf(q.level))
    expect([...idx].sort((a, b) => a - b)).toEqual(idx)
  })
  it('every question has four distinct options and an explanation', () => {
    for (const q of placementQuestions) {
      expect(q.options).toHaveLength(4)
      expect(new Set(q.options).size).toBe(4)
      expect(q.explain.length).toBeGreaterThan(20)
    }
  })
  it('turns into mcq exercises with the correct answer first', () => {
    const ex = placementExercises()
    expect(ex.every((e) => e.kind === 'mcq')).toBe(true)
    expect(ex[1]).toMatchObject({ kind: 'mcq', options: ['kommen', 'kommt', 'komme', 'kommst'] })
  })
})

describe('placeLevel', () => {
  it('a total beginner starts at A1', () => expect(placeLevel(all(false))).toBe('A1'))
  it('securing A1 starts at A2', () => expect(placeLevel(upTo('A1'))).toBe('A2'))
  it('securing A1–B1 starts at B2', () => expect(placeLevel(upTo('B1'))).toBe('B2'))
  it('everything right starts at B2', () => expect(placeLevel(all(true))).toBe('B2'))
  it('2 of 3 counts as secure, 1 of 3 does not', () => {
    const r = all(false)
    r[0] = r[1] = true // A1: 2/3
    r[3] = true // A2: 1/3
    expect(placeLevel(r)).toBe('A2')
  })
  it('does not skip a weak level even if a higher one is right', () => {
    const r = upTo('B2')
    r[3] = r[4] = r[5] = false // A2 all wrong
    expect(placeLevel(r)).toBe('A2')
  })
  it('levelScores counts per level', () => expect(levelScores(upTo('A2'))).toEqual({ A1: { correct: 3, total: 3 }, A2: { correct: 3, total: 3 }, B1: { correct: 0, total: 3 }, B2: { correct: 0, total: 3 } }))
})

describe('estimatePlan', () => {
  it('sums the levels from start to goal', () => {
    const p = estimatePlan('A1', 'B1', 30)
    expect(p.levels).toEqual(['A1', 'A2', 'B1'])
    expect(p.hours).toEqual([60 + 120 + 160, 150 + 180 + 240])
    expect(p.weeks[0]).toBe(Math.ceil(340 / 3.5))
  })
  it('more minutes means fewer weeks', () => expect(estimatePlan('A1', 'B2', 45).weeks[1]).toBeLessThan(estimatePlan('A1', 'B2', 10).weeks[1]))
  it('never plans backwards when the goal is below the start', () => expect(estimatePlan('B1', 'A2', 20).levels).toEqual(['B1']))
  it('labels durations as ranges', () => {
    expect(durationLabel([4, 10])).toBe('4–10 weeks')
    expect(durationLabel([40, 87])).toBe('9–20 months')
    expect(durationLabel([120, 300])).toBe('2.3–5.8 years')
  })
})
