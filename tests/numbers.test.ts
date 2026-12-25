import { describe, expect, it } from 'vitest'
import { checkDigits, checkWords, germanVariants, makeDrill, numberToGerman } from '@/modules/tools/data'

describe('numberToGerman', () => {
  it.each([
    [0, 'null'],
    [1, 'eins'],
    [7, 'sieben'],
    [11, 'elf'],
    [12, 'zwölf'],
    [16, 'sechzehn'],
    [17, 'siebzehn'],
    [20, 'zwanzig'],
    [21, 'einundzwanzig'],
    [30, 'dreißig'],
    [35, 'fünfunddreißig'],
    [70, 'siebzig'],
    [99, 'neunundneunzig'],
    [100, 'hundert'],
    [101, 'hunderteins'],
    [111, 'hundertelf'],
    [200, 'zweihundert'],
    [365, 'dreihundertfünfundsechzig'],
    [1000, 'tausend'],
    [1001, 'tausendeins'],
    [1234, 'tausendzweihundertvierunddreißig'],
    [2026, 'zweitausendsechsundzwanzig'],
    [21000, 'einundzwanzigtausend'],
    [101000, 'hunderteintausend'],
    [999999, 'neunhundertneunundneunzigtausendneunhundertneunundneunzig'],
  ])('%i → %s', (n, words) => {
    expect(numberToGerman(n)).toBe(words)
  })

  it('accepts the ein- forms too', () => {
    expect(germanVariants(1000)).toContain('eintausend')
    expect(germanVariants(1000)).toContain('tausend')
    expect(germanVariants(100)).toContain('einhundert')
    expect(germanVariants(1234)).toContain('eintausendzweihundertvierunddreißig')
  })

  it('rejects out-of-range input', () => {
    expect(() => numberToGerman(-1)).toThrow()
    expect(() => numberToGerman(1_000_000)).toThrow()
    expect(() => numberToGerman(1.5)).toThrow()
  })
})

describe('drills', () => {
  const seq = (...xs: number[]) => {
    let i = 0
    return () => xs[i++ % xs.length]!
  }

  it('checks prices written in several ways', () => {
    // band <0.6 → euros 1–99; cents branch; values chosen so euros = 12, cents = 50
    const d = makeDrill('price', seq(0.1, 0.1171, 0.9, 0.5))
    expect(d.kind).toBe('price')
    const [euros, cents] = d.digits.replace(' €', '').split(',')
    expect(checkDigits(d, `${euros},${cents}`)).toBe(true)
    expect(checkDigits(d, `${euros}.${cents} €`)).toBe(true)
    expect(checkWords(d, d.words)).toBe(true)
  })

  it('says "ein Uhr" and "ein Euro", never "eins Uhr"', () => {
    for (let i = 0; i < 400; i++) {
      const t = makeDrill('time')
      expect(t.words).not.toMatch(/eins Uhr/)
      expect(checkDigits(t, t.digits)).toBe(true)
      const p = makeDrill('price')
      expect(p.words).not.toMatch(/^eins Euro/)
      expect(checkDigits(p, p.digits)).toBe(true)
      expect(checkWords(p, p.words)).toBe(true)
      const n = makeDrill('number')
      expect(checkDigits(n, n.digits)).toBe(true)
      expect(checkWords(n, n.words)).toBe(true)
      const ph = makeDrill('phone')
      expect(checkDigits(ph, ph.digits)).toBe(true)
    }
  })

  it('accepts "zwo" for phone numbers', () => {
    const d = makeDrill('phone')
    expect(checkWords(d, d.words.replace(/zwei/g, 'zwo'))).toBe(true)
  })
})
