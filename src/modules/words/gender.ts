import type { Gender } from '@/content/types'

/**
 * Noun-ending patterns that help guess der/die/das. These are patterns, not rules: each has exceptions,
 * and the tip says so when the current word is one of them.
 */
interface Pattern {
  test: (w: string) => boolean
  gender: Gender
  label: string
  /** "always" patterns have (almost) no exceptions; "mostly" ones do. */
  strength: 'always' | 'mostly' | 'often'
  examples: string
  /** Patterns that only describe a subgroup (e.g. female job titles) are shown only when they fit. */
  onlyWhenMatches?: boolean
  exception?: string
}

const ends = (...xs: string[]) => (w: string) => xs.some((x) => w.toLowerCase().endsWith(x))

const PATTERNS: Pattern[] = [
  { test: ends('chen'), gender: 'das', label: '-chen', strength: 'always', examples: 'das Mädchen, das Brötchen' },
  { test: ends('lein'), gender: 'das', label: '-lein', strength: 'always', examples: 'das Fräulein, das Büchlein' },
  { test: ends('ung'), gender: 'die', label: '-ung', strength: 'always', examples: 'die Wohnung, die Bewerbung' },
  { test: ends('heit'), gender: 'die', label: '-heit', strength: 'always', examples: 'die Gesundheit, die Sicherheit' },
  { test: ends('keit'), gender: 'die', label: '-keit', strength: 'always', examples: 'die Möglichkeit, die Tätigkeit' },
  { test: ends('schaft'), gender: 'die', label: '-schaft', strength: 'always', examples: 'die Mannschaft, die Wirtschaft' },
  { test: ends('tion', 'sion'), gender: 'die', label: '-ion', strength: 'always', examples: 'die Information, die Version' },
  { test: ends('tät'), gender: 'die', label: '-tät', strength: 'always', examples: 'die Qualität, die Universität' },
  { test: ends('ismus'), gender: 'der', label: '-ismus', strength: 'always', examples: 'der Tourismus, der Journalismus' },
  { test: ends('ling'), gender: 'der', label: '-ling', strength: 'mostly', examples: 'der Lehrling, der Frühling' },
  { test: ends('ik'), gender: 'die', label: '-ik', strength: 'mostly', examples: 'die Technik, die Klinik' },
  { test: ends('ei'), gender: 'die', label: '-ei', strength: 'mostly', examples: 'die Bäckerei, die Polizei', exception: 'Short words like das Ei are exceptions.' },
  { test: ends('ment'), gender: 'das', label: '-ment', strength: 'mostly', examples: 'das Dokument, das Argument', onlyWhenMatches: true },
  { test: ends('ium', 'zentrum', 'datum', 'visum'), gender: 'das', label: '-um (Latin words)', strength: 'mostly', examples: 'das Visum, das Studium', onlyWhenMatches: true },
  { test: ends('erin', 'gin', 'tin', 'nin', 'rin', 'fin', 'din'), gender: 'die', label: '-in (women in a job)', strength: 'always', examples: 'die Kollegin, die Ärztin', onlyWhenMatches: true },
  { test: (w) => /^ge[^aeiouäöü].*e$/i.test(w), gender: 'das', label: 'Ge-…-e', strength: 'often', examples: 'das Gebäude, das Gemüse', exception: 'Some are not, e.g. der Gedanke.' },
  { test: ends('e'), gender: 'die', label: '-e', strength: 'often', examples: 'die Straße, die Miete', exception: 'Male people and some animals ending in -e are der (der Kollege, der Kunde), and a few are das (das Ende).' },
  { test: ends('er'), gender: 'der', label: '-er (people, tools)', strength: 'often', examples: 'der Lehrer, der Computer', exception: 'Many -er nouns are not der: die Mutter, das Fenster, das Zimmer.' },
  { test: (w) => /^ge[^aeiouäöü]/i.test(w), gender: 'das', label: 'Ge-', strength: 'often', examples: 'das Gespräch, das Gehalt', exception: 'There are exceptions such as der Geburtstag or die Gebühr.' },
]

export interface GenderTip {
  text: string
  exception: boolean
}

export function genderTip(de: string, gender: Gender): GenderTip | null {
  const p = PATTERNS.find((x) => x.test(de))
  if (!p) return null
  const fits = p.gender === gender
  if (!fits && p.onlyWhenMatches) return null
  const strength = p.strength === 'always' ? 'are' : p.strength === 'mostly' ? 'are mostly' : 'are often'
  if (fits) return { text: `Pattern: nouns ending in ${p.label} ${strength} ${p.gender} (${p.examples}).`, exception: false }
  return { text: `Exception! Nouns ending in ${p.label} ${strength} ${p.gender}, but this one is ${gender}. ${p.exception ?? ''}`.trim(), exception: true }
}
