import { beforeEach, describe, expect, it, vi } from 'vitest'

// A minimal in-memory localStorage + window, so the store runs under node.
class MemoryStorage {
  data = new Map<string, string>()
  getItem(k: string) {
    return this.data.has(k) ? this.data.get(k)! : null
  }
  setItem(k: string, v: string) {
    this.data.set(k, String(v))
  }
  removeItem(k: string) {
    this.data.delete(k)
  }
  clear() {
    this.data.clear()
  }
}
const storage = new MemoryStorage()
vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {}, removeEventListener: () => {} })

const store = await import('@/lib/store')
const { newCard } = await import('@/lib/srs')

beforeEach(() => {
  storage.clear()
  store.resetMemory()
})

describe('streak', () => {
  const now = new Date(2026, 11, 25, 15)
  it('is 0 with no days', () => expect(store.streak([], now)).toBe(0))
  it('counts consecutive days ending today', () => expect(store.streak(['2026-12-23', '2026-12-24', '2026-12-25'], now)).toBe(3))
  it('survives until tonight if yesterday was the last day', () => expect(store.streak(['2026-12-23', '2026-12-24'], now)).toBe(2))
  it('breaks on a gap', () => expect(store.streak(['2026-12-21', '2026-12-23', '2026-12-25'], now)).toBe(1))
  it('is 0 when the last day was two days ago', () => expect(store.streak(['2026-12-22', '2026-12-23'], now)).toBe(0))
  it('crosses month boundaries', () => expect(store.streak(['2026-11-30', '2026-12-01'], new Date(2026, 11, 1, 9))).toBe(2))
})

describe('today', () => {
  it('formats local dates with zero padding', () => expect(store.today(new Date(2027, 0, 5))).toBe('2027-01-05'))
})

describe('recordActivity', () => {
  it('adds XP, marks today once and logs XP per day', () => {
    store.recordActivity(30)
    store.recordActivity(12.4)
    const s = store.load()
    expect(s.xp).toBe(42)
    expect(s.days).toEqual([store.today()])
    expect(store.xpToday(s)).toBe(42)
  })

  it('never subtracts XP', () => {
    store.recordActivity(-50)
    expect(store.load().xp).toBe(0)
  })

  it('deduplicates SRS cards by id', () => {
    const a = newCard('p:x:0', 'phrase', 'Hallo', 'Hello')
    const b = newCard('p:x:1', 'phrase', 'Tschüss', 'Bye')
    store.recordActivity(10, [a, b])
    store.recordActivity(10, [{ ...a, front: 'changed' }, newCard('p:x:2', 'phrase', 'Danke', 'Thanks')])
    const cards = store.load().cards
    expect(cards.map((c) => c.id)).toEqual(['p:x:0', 'p:x:1', 'p:x:2'])
    expect(cards[0]!.front).toBe('Hallo')
  })

  it('persists to localStorage and survives a reload', () => {
    store.recordActivity(15)
    store.resetMemory()
    expect(store.load().xp).toBe(15)
    expect(JSON.parse(storage.getItem('kommpass:v1')!).xp).toBe(15)
  })
})

describe('backup', () => {
  it('round-trips through export and import', () => {
    store.recordActivity(20)
    const json = store.exportJson()
    store.save(store.emptyState())
    expect(store.importJson(json)).toEqual({ ok: true })
    expect(store.load().xp).toBe(20)
  })
  it('rejects files that are not backups', () => {
    expect(store.importJson('{"hello":1}').ok).toBe(false)
    expect(store.importJson('not json').ok).toBe(false)
  })
  it('loads older backups without the XP log', () => {
    const old = { ...store.emptyState(), xp: 5 } as Record<string, unknown>
    delete old.log
    expect(store.importJson(JSON.stringify(old))).toEqual({ ok: true })
  })
  it('falls back to a fresh state when storage holds garbage', () => {
    storage.setItem('kommpass:v1', '{broken')
    store.resetMemory()
    expect(store.load()).toEqual(store.emptyState())
  })
})
