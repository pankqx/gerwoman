import { describe, expect, it } from 'vitest'
import { isAccepted, normaliseDe, shuffled, similarity, speechMatch } from '@/lib/match'

describe('normaliseDe', () => {
  it('lowercases and strips punctuation', () => expect(normaliseDe('  Guten Tag, Frau Müller! ')).toBe('guten tag frau mueller'))
  it('maps ß and umlauts to their spellings', () => expect(normaliseDe('Straße Öl Übung Äpfel')).toBe('strasse oel uebung aepfel'))
  it('handles German quotes and dashes', () => expect(normaliseDe('„Ja“ – sicher…')).toBe('ja sicher'))
})

describe('isAccepted', () => {
  it('accepts case, punctuation and spelling variants', () => {
    expect(isAccepted('ich heiße priya', ['Ich heiße Priya.'])).toBe(true)
    expect(isAccepted('Ich heisse Priya', ['Ich heiße Priya.'])).toBe(true)
    expect(isAccepted('Tschuess', ['Tschüss!'])).toBe(true)
  })
  it('accepts any of several answers', () => expect(isAccepted('Servus', ['Hallo', 'Servus', 'Grüezi'])).toBe(true))
  it('rejects wrong and empty answers', () => {
    expect(isAccepted('Ich heiße', ['Ich heiße Priya.'])).toBe(false)
    expect(isAccepted('   ', ['…'])).toBe(false)
  })
})

describe('speechMatch', () => {
  it('scores an exact transcript as a match', () => expect(speechMatch('Guten Morgen', 'Guten Morgen!')).toEqual({ score: 1, level: 'match' }))
  it('scores a near miss as close', () => expect(speechMatch('Ich komme aus Indian', 'Ich komme aus Indien.').level).not.toBe('different'))
  it('scores unrelated speech as different', () => expect(speechMatch('Hallo', 'Können Sie das bitte wiederholen?').level).toBe('different'))
  it('similarity is symmetric and bounded', () => {
    const a = similarity('Bahnhof', 'Bahnhöfe')
    expect(a).toBeGreaterThan(0)
    expect(a).toBeLessThanOrEqual(1)
    expect(similarity('Bahnhöfe', 'Bahnhof')).toBeCloseTo(a)
  })
})

describe('shuffled', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f']
  it('is stable for a seed', () => expect(shuffled(items, 'lesson:1')).toEqual(shuffled(items, 'lesson:1')))
  it('keeps every item', () => expect([...shuffled(items, 'x')].sort()).toEqual(items))
  it('does not mutate the input', () => {
    const copy = [...items]
    shuffled(items, 'y')
    expect(items).toEqual(copy)
  })
  it('differs across seeds', () => {
    const orders = new Set(['s1', 's2', 's3', 's4', 's5'].map((s) => shuffled(items, s).join('')))
    expect(orders.size).toBeGreaterThan(1)
  })
})
