import type { Exercise, Level } from '@/content/types'

/** A short placement check: three questions per level. options[0] is always correct (the player shuffles). */
export interface PlacementQuestion {
  level: Level
  prompt: string
  options: string[]
  explain: string
}

export const placementQuestions: PlacementQuestion[] = [
  {
    level: 'A1',
    prompt: 'A new colleague asks: „Wie heißt du?“ What do you answer?',
    options: ['Ich heiße Priya.', 'Ich komme aus Pune.', 'Mir geht es gut.', 'Ich wohne in Köln.'],
    explain: '„Wie heißt du?“ means “What is your name?”. You answer with „Ich heiße …“.',
  },
  {
    level: 'A1',
    prompt: 'Complete: „Wir ___ aus Indien.“',
    options: ['kommen', 'kommt', 'komme', 'kommst'],
    explain: 'With „wir“ the verb ends in -en: wir kommen.',
  },
  {
    level: 'A1',
    prompt: 'Complete: „___ Bahnhof ist dort drüben.“',
    options: ['Der', 'Die', 'Das', 'Den'],
    explain: '„Bahnhof“ (station) is masculine: der Bahnhof. As the subject it stays „der“.',
  },
  {
    level: 'A2',
    prompt: 'Complete: „Gestern ___ ich mit dem Zug nach Berlin gefahren.“',
    options: ['bin', 'habe', 'war', 'wurde'],
    explain: 'Verbs of movement like „fahren“ build the perfect tense with „sein“: ich bin gefahren.',
  },
  {
    level: 'A2',
    prompt: 'Complete: „Ich gebe ___ Kollegin das Dokument.“',
    options: ['der', 'die', 'den', 'das'],
    explain: 'The person who receives something is in the dative. Feminine „die Kollegin“ becomes „der Kollegin“.',
  },
  {
    level: 'A2',
    prompt: 'Complete: „Ich ___ morgen leider nicht zum Termin kommen.“',
    options: ['kann', 'kannst', 'können', 'könnt'],
    explain: 'Modal verb „können“ with „ich“: ich kann. The main verb „kommen“ goes to the end.',
  },
  {
    level: 'B1',
    prompt: 'Complete: „Ich lerne Deutsch, weil ich in München ___.“',
    options: ['arbeiten möchte', 'möchte arbeiten', 'arbeiten möchten', 'möchte zu arbeiten'],
    explain: 'After „weil“ the conjugated verb moves to the very end: … weil ich in München arbeiten möchte.',
  },
  {
    level: 'B1',
    prompt: 'Complete: „Das ist der Kollege, ___ mir beim Umzug geholfen hat.“',
    options: ['der', 'den', 'dem', 'dessen'],
    explain: 'The colleague is the subject of „geholfen hat“, so the relative pronoun is nominative: der.',
  },
  {
    level: 'B1',
    prompt: 'Which request is the most polite in a work email?',
    options: [
      'Könnten Sie mir bitte die Unterlagen schicken?',
      'Schicken Sie mir die Unterlagen!',
      'Du schickst mir die Unterlagen.',
      'Sie müssen mir die Unterlagen schicken.',
    ],
    explain: '„Könnten Sie … bitte …?“ (Konjunktiv II) is the standard polite request at work.',
  },
  {
    level: 'B2',
    prompt: 'Complete: „Der Vertrag ___ gestern von beiden Seiten unterschrieben.“',
    options: ['wurde', 'wird', 'hat', 'würde'],
    explain: 'Passive in the past (Präteritum): wurde + Partizip II. „gestern“ tells you it is past.',
  },
  {
    level: 'B2',
    prompt: 'Complete: „___ des schlechten Wetters fand das Meeting wie geplant statt.“',
    options: ['Trotz', 'Obwohl', 'Deshalb', 'Außerdem'],
    explain: '„trotz“ is a preposition with the genitive (des Wetters). „obwohl“ would need a whole clause.',
  },
  {
    level: 'B2',
    prompt: 'Which sentence fits a formal complaint email and is correct?',
    options: [
      'Ich bitte Sie, den Fehler bis Freitag zu beheben.',
      'Ich bitte Sie, den Fehler bis Freitag beheben.',
      'Mach den Fehler bis Freitag mal weg.',
      'Ich bitte dich, dass du den Fehler bis Freitag behebst.',
    ],
    explain: '„jemanden bitten, etwas zu tun“ needs „zu“ before the infinitive, and „Sie“ is the formal address.',
  },
]

export function placementExercises(): Exercise[] {
  return placementQuestions.map((q) => ({ kind: 'mcq', prompt: q.prompt, options: q.options, explain: q.explain }))
}

const ORDER: Level[] = ['A1', 'A2', 'B1', 'B2']

export function levelScores(results: boolean[]): Record<Level, { correct: number; total: number }> {
  const out = { A1: { correct: 0, total: 0 }, A2: { correct: 0, total: 0 }, B1: { correct: 0, total: 0 }, B2: { correct: 0, total: 0 } }
  placementQuestions.forEach((q, i) => {
    out[q.level].total++
    if (results[i]) out[q.level].correct++
  })
  return out
}

/**
 * Where to start: climb level by level while the learner gets at least 2 of 3 right.
 * The start level is the first level not yet secure; someone who secures everything starts at B2.
 */
export function placeLevel(results: boolean[]): Level {
  const scores = levelScores(results)
  for (const level of ORDER) if (scores[level].correct < 2) return level
  return 'B2'
}

/**
 * Rough guided-learning hours per level (common guidance from language schools; real numbers vary a lot by
 * person, prior languages and immersion). Used only to show an honest range, labelled as an estimate.
 */
export const LEVEL_HOURS: Record<Level, [number, number]> = {
  A1: [60, 150],
  A2: [120, 180],
  B1: [160, 240],
  B2: [200, 300],
}

export interface PlanEstimate {
  /** Levels still to complete, from start to goal inclusive. */
  levels: Level[]
  hours: [number, number]
  weeks: [number, number]
}

export function estimatePlan(start: Level, goal: Level, minutesPerDay: number): PlanEstimate {
  const from = ORDER.indexOf(start)
  const to = Math.max(from, ORDER.indexOf(goal))
  const levels = ORDER.slice(from, to + 1)
  const hours: [number, number] = [0, 0]
  for (const l of levels) {
    hours[0] += LEVEL_HOURS[l][0]
    hours[1] += LEVEL_HOURS[l][1]
  }
  const perWeek = (Math.max(5, minutesPerDay) * 7) / 60
  return { levels, hours, weeks: [Math.ceil(hours[0] / perWeek), Math.ceil(hours[1] / perWeek)] }
}

/** "about 14–21 months" style label for a number of weeks. */
export function durationLabel(weeks: [number, number]): string {
  const [a, b] = weeks
  if (b <= 16) return `${a}–${b} weeks`
  const m = (w: number) => Math.max(1, Math.round(w / 4.35))
  if (b <= 104) return `${m(a)}–${m(b)} months`
  const y = (w: number) => Math.round((w / 52) * 10) / 10
  return `${y(a)}–${y(b)} years`
}
