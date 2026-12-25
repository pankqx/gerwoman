import { describe, expect, it } from 'vitest'
import { allLessons } from '@/content/course'
import { decks } from '@/content/vocab'
import { rolePlays, templates, interviewQuestions } from '@/content/work'
import { guides, checklist } from '@/content/hub'
import { examSets, examInfo } from '@/content/exams'

const unique = (xs: string[]) => new Set(xs).size === xs.length

describe('course content', () => {
  it('has unique lesson slugs across all levels', () => {
    expect(allLessons.length).toBeGreaterThanOrEqual(40)
    expect(unique(allLessons.map((l) => l.slug))).toBe(true)
  })
  for (const l of allLessons)
    it(`${l.slug} is well formed`, () => {
      expect(l.phrases.length).toBeGreaterThanOrEqual(8)
      expect(l.grammar.length).toBeGreaterThanOrEqual(1)
      const kinds = new Set(l.exercises.map((e) => e.kind))
      for (const k of ['mcq', 'order', 'type', 'listen', 'speak']) expect(kinds.has(k as never), `${l.slug} lacks ${k}`).toBe(true)
      for (const e of l.exercises) {
        if (e.kind === 'mcq' || e.kind === 'listen') {
          expect(e.options.length).toBeGreaterThanOrEqual(3)
          expect(unique(e.options), `${l.slug}: duplicate options`).toBe(true)
        }
        if (e.kind === 'order') {
          expect(e.tokens.length).toBeGreaterThanOrEqual(3)
          expect(e.tokens.every((t) => t.trim() === t && t.length > 0)).toBe(true)
        }
        if (e.kind === 'type') expect(e.accept.length).toBeGreaterThanOrEqual(1)
      }
    })
})

describe('vocabulary', () => {
  it('every noun has a gender and a plural', () => {
    for (const d of decks)
      for (const w of d.words)
        if (w.pos === 'noun') {
          expect(w.gender, `${d.slug}/${w.de}`).toBeDefined()
          expect(w.plural, `${d.slug}/${w.de}`).toBeDefined()
          expect(w.de[0], `${w.de} capitalised`).toBe(w.de[0]!.toUpperCase())
        }
  })
  it('no duplicate words inside a deck', () => {
    for (const d of decks) expect(unique(d.words.map((w) => w.de)), d.slug).toBe(true)
  })
})

describe('work studio', () => {
  for (const r of rolePlays)
    it(`role-play ${r.slug} is a connected graph that can end`, () => {
      const ids = new Set(r.nodes.map((n) => n.id))
      expect(ids.has(r.start)).toBe(true)
      const seen = new Set<string>()
      const stack = [r.start]
      let ends = false
      while (stack.length) {
        const id = stack.pop()!
        if (seen.has(id)) continue
        seen.add(id)
        const node = r.nodes.find((n) => n.id === id)!
        expect(node.replies.some((x) => x.good), `${r.slug}/${id} has a good reply`).toBe(true)
        for (const rep of node.replies) {
          if (rep.next === 'end') ends = true
          else {
            expect(ids.has(rep.next), `${r.slug}: ${rep.next}`).toBe(true)
            stack.push(rep.next)
          }
        }
      }
      expect(ends).toBe(true)
      expect(seen.size).toBe(ids.size)
    })
  it('every template placeholder has a field', () => {
    for (const t of templates) {
      const keys = [...t.template.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
      for (const k of keys) expect(t.fields.some((f) => f.key === k), `${t.slug}: ${k}`).toBe(true)
    }
  })
  it('has interview questions', () => expect(interviewQuestions.length).toBeGreaterThanOrEqual(10))
})

describe('hub', () => {
  it('guides have official https sources and a checked date', () => {
    expect(unique(guides.map((g) => g.slug))).toBe(true)
    for (const g of guides) {
      expect(g.sources.length, g.slug).toBeGreaterThanOrEqual(1)
      for (const s of g.sources) expect(s.url.startsWith('https://'), s.url).toBe(true)
      expect(g.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })
  it('checklist items point to real guides', () => {
    const slugs = new Set(guides.map((g) => g.slug))
    for (const c of checklist) if (c.guide) expect(slugs.has(c.guide), c.id).toBe(true)
    expect(unique(checklist.map((c) => c.id))).toBe(true)
  })
})

describe('exams', () => {
  it('sets cover all four parts and link to official pages', () => {
    for (const s of examSets) {
      const parts = new Set(s.tasks.map((t) => t.part))
      expect(parts.size, s.slug).toBe(4)
      for (const t of s.tasks) if (t.options.length) expect(unique(t.options)).toBe(true)
        else expect(t.model, `${s.slug} model answer`).toBeTruthy()
    }
    for (const e of examInfo) expect(e.url.startsWith('https://')).toBe(true)
  })
})
