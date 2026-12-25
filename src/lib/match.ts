/** German answer matching: forgiving about case, punctuation, ß/ss and umlaut spellings (ä = ae). */
export function normaliseDe(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[„“”"'’‚‘.,!?;:()\-–—…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function isAccepted(answer: string, accept: string[]): boolean {
  const a = normaliseDe(answer)
  return a.length > 0 && accept.some((x) => normaliseDe(x) === a)
}

function lcs(a: string[], b: string[]): number {
  let prev = new Array(b.length + 1).fill(0)
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0)
    for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1])
    prev = cur
  }
  return prev[b.length]
}

/** Similarity 0–1 by characters (Dice ratio on the longest common subsequence). */
export function similarity(x: string, y: string): number {
  const a = [...normaliseDe(x).replace(/ /g, '')]
  const b = [...normaliseDe(y).replace(/ /g, '')]
  if (!a.length && !b.length) return 1
  if (!a.length || !b.length) return 0
  return (2 * lcs(a, b)) / (a.length + b.length)
}

export type MatchLevel = 'match' | 'close' | 'different'
export function speechMatch(transcript: string, target: string): { score: number; level: MatchLevel } {
  const score = similarity(transcript, target)
  return { score, level: score >= 0.85 ? 'match' : score >= 0.6 ? 'close' : 'different' }
}

/** Stable shuffle: same seed gives the same order, so tests and the UI agree. */
export function shuffled<T>(items: T[], seed: string): T[] {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
    const j = h % (i + 1)
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}
