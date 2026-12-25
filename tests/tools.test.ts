import { describe, expect, it } from 'vitest'
import { caseQuiz, definite, indefinite, sounds, verbs } from '@/modules/tools/data'

const find = (inf: string) => {
  const v = verbs.find((x) => x.inf === inf)
  if (!v) throw new Error(`missing verb ${inf}`)
  return v
}

describe('verbs', () => {
  it('has the core verbs, each with six forms, a Partizip II and an auxiliary', () => {
    expect(verbs.length).toBeGreaterThanOrEqual(25)
    for (const v of verbs) {
      expect(v.present).toHaveLength(6)
      v.present.forEach((f) => expect(f.trim()).not.toBe(''))
      expect(v.partizip).toMatch(/^ge/)
      expect(['haben', 'sein']).toContain(v.aux)
    }
    expect(new Set(verbs.map((v) => v.inf)).size).toBe(verbs.length)
  })

  it('conjugates irregular and stem-changing verbs correctly', () => {
    expect(find('sein').present).toEqual(['bin', 'bist', 'ist', 'sind', 'seid', 'sind'])
    expect(find('haben').present[2]).toBe('hat')
    expect(find('fahren').present[1]).toBe('fährst')
    expect(find('sprechen').present[2]).toBe('spricht')
    expect(find('essen').present[1]).toBe('isst')
    expect(find('nehmen').present[1]).toBe('nimmst')
    expect(find('wissen').present[0]).toBe('weiß')
    expect(find('arbeiten').present[1]).toBe('arbeitest')
    expect(find('treffen').present[2]).toBe('trifft')
    expect(find('können').present[0]).toBe('kann')
  })

  it('uses sein for movement and change of state', () => {
    for (const inf of ['sein', 'werden', 'gehen', 'kommen', 'fahren']) expect(find(inf).aux).toBe('sein')
    for (const inf of ['haben', 'arbeiten', 'schlafen', 'treffen']) expect(find(inf).aux).toBe('haben')
    expect(find('gehen').partizip).toBe('gegangen')
    expect(find('wissen').partizip).toBe('gewusst')
  })
})

describe('cases', () => {
  it('has the standard article table', () => {
    expect(definite.Akkusativ[0]).toBe('den')
    expect(definite.Dativ.slice(0, 3)).toEqual(['dem', 'der', 'dem'])
    expect(indefinite.Akkusativ[0]).toBe('einen')
    expect(indefinite.Dativ[1]).toBe('einer')
  })

  it('every quiz item has a blank and four distinct options', () => {
    for (const q of caseQuiz) {
      expect(q.sentence).toContain('___')
      expect(new Set(q.options).size).toBe(4)
    }
  })
})

describe('sounds', () => {
  it('covers the key sounds with examples', () => {
    const labels = sounds.map((s) => s.label)
    for (const l of ['ä', 'ö', 'ü', 'ß', 'ei', 'ie', 'z', 'w', 'v', 'j', 'r']) expect(labels).toContain(l)
    sounds.forEach((s) => expect(s.examples.length).toBeGreaterThan(0))
  })
})
