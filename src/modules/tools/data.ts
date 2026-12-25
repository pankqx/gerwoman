/**
 * Data and German-generation helpers for the Tools section.
 * Everything here is hand-checked; numbers are generated in code and covered by tests/numbers.test.ts.
 */

/* ---------------- Numbers ---------------- */

const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']

interface NumberStyle {
  /** "einhundert" instead of "hundert" */
  einHundert?: boolean
  /** "eintausend" instead of "tausend" */
  einTausend?: boolean
}

/** 1–99. `compound` gives "ein" for 1 (used before "hundert", "tausend" and inside "einundzwanzig"). */
function below100(n: number, compound: boolean): string {
  if (n === 1) return compound ? 'ein' : 'eins'
  if (n < 20) return ONES[n]!
  const t = Math.floor(n / 10)
  const u = n % 10
  if (u === 0) return TENS[t]!
  return `${u === 1 ? 'ein' : ONES[u]!}und${TENS[t]!}`
}

/** 1–999. */
function below1000(n: number, compound: boolean, style: NumberStyle): string {
  const h = Math.floor(n / 100)
  const r = n % 100
  let out = ''
  if (h > 0) out = h === 1 ? (style.einHundert ? 'einhundert' : 'hundert') : `${ONES[h]!}hundert`
  if (r > 0) out += below100(r, compound)
  return out
}

/** German number words for 0–999 999, written as one word (as German does): 1234 → "tausendzweihundertvierunddreißig". */
export function numberToGerman(n: number, style: NumberStyle = {}): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999) throw new RangeError(`numberToGerman supports whole numbers 0–999999, got ${n}`)
  if (n === 0) return 'null'
  const th = Math.floor(n / 1000)
  const rest = n % 1000
  let out = ''
  if (th > 0) out = th === 1 ? (style.einTausend ? 'eintausend' : 'tausend') : `${below1000(th, true, style)}tausend`
  if (rest > 0) out += below1000(rest, false, style)
  return out
}

/** Every common correct spelling of a number (with and without "ein-" before hundert/tausend). */
export function germanVariants(n: number): string[] {
  const set = new Set<string>()
  for (const einHundert of [false, true]) for (const einTausend of [false, true]) set.add(numberToGerman(n, { einHundert, einTausend }))
  return [...set]
}

/** Compare typed German number words: case, spaces, hyphens and ß/ss are forgiven. */
export function normaliseWords(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[^a-z0-9,:]/g, '')
}

export type DrillKind = 'number' | 'price' | 'phone' | 'time'

export interface Drill {
  kind: DrillKind
  /** What the learner sees in "read" mode, e.g. "12,50 €". */
  digits: string
  /** German words (spoken and accepted). */
  words: string
  /** The value to compare digit answers against: the number, the price in cents, the phone digits, or minutes since midnight. */
  value: string
  /** Accepted word answers (normalised). */
  acceptWords: string[]
  hint: string
}

const DIGIT_WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun']

/** Number word used before a noun ("ein Euro", "einundzwanzig Euro"); for ...01 both "hundertein" and "hunderteins" are heard. */
function beforeNoun(n: number): string[] {
  const w = numberToGerman(n)
  if (n === 1) return ['ein']
  if (n % 100 === 1 && w.endsWith('eins')) return [w.slice(0, -1), w]
  return [w]
}

function rnd(rand: () => number, min: number, max: number) {
  return min + Math.floor(rand() * (max - min + 1))
}

export function makeDrill(kind: DrillKind, rand: () => number = Math.random): Drill {
  if (kind === 'number') {
    const band = rand()
    const n = band < 0.35 ? rnd(rand, 0, 99) : band < 0.7 ? rnd(rand, 100, 999) : band < 0.9 ? rnd(rand, 1000, 9999) : rnd(rand, 10000, 999999)
    return {
      kind,
      digits: n.toLocaleString('de-DE'),
      words: numberToGerman(n),
      value: String(n),
      acceptWords: germanVariants(n).map(normaliseWords),
      hint: 'German says the ones before the tens: 25 = fünfundzwanzig ("five-and-twenty").',
    }
  }
  if (kind === 'price') {
    const euros = rand() < 0.6 ? rnd(rand, 1, 99) : rnd(rand, 100, 2500)
    const cents = rand() < 0.25 ? 0 : rnd(rand, 1, 99)
    const centsStr = String(cents).padStart(2, '0')
    const euroForms = beforeNoun(euros)
    const main = euroForms[0]!
    const words = cents === 0 ? `${main} Euro` : `${main} Euro ${numberToGerman(cents)}`
    const variants: string[] = []
    for (const e of euroForms) {
      if (cents === 0) variants.push(`${e} Euro`)
      else variants.push(`${e} Euro ${numberToGerman(cents)}`, `${e} Euro und ${numberToGerman(cents)} Cent`, `${e} Euro ${numberToGerman(cents)} Cent`)
    }
    return {
      kind,
      digits: `${euros.toLocaleString('de-DE')},${centsStr} €`,
      words,
      value: String(euros * 100 + cents),
      acceptWords: variants.map(normaliseWords),
      hint: 'Prices: say the euros, then "Euro", then the cents: 4,90 € = vier Euro neunzig. Germany writes a comma before the cents.',
    }
  }
  if (kind === 'phone') {
    const prefix = ['0151', '0160', '0171', '0176', '030', '089', '040'][rnd(rand, 0, 6)]!
    let rest = ''
    const len = prefix.length === 3 ? 8 : 7
    for (let i = 0; i < len; i++) rest += String(rnd(rand, 0, 9))
    const all = prefix + rest
    const words = [...all].map((d) => DIGIT_WORDS[Number(d)]!).join(' ')
    return {
      kind,
      digits: `${prefix} ${rest}`,
      words,
      value: all,
      acceptWords: [normaliseWords(words), normaliseWords(words.replace(/zwei/g, 'zwo'))],
      hint: 'On the phone many Germans say "zwo" instead of "zwei" so it is not confused with "drei". Digits are read one by one or in pairs.',
    }
  }
  const h = rnd(rand, 0, 23)
  const m = [0, 5, 10, 15, 20, 30, 40, 45, 50][rnd(rand, 0, 8)]!
  const hh = String(h).padStart(2, '0')
  const mm = String(m).padStart(2, '0')
  const hourWord = h === 1 ? 'ein' : numberToGerman(h)
  const words = m === 0 ? `${hourWord} Uhr` : `${hourWord} Uhr ${numberToGerman(m)}`
  return {
    kind,
    digits: `${hh}:${mm}`,
    words,
    value: String(h * 60 + m),
    acceptWords: [normaliseWords(words)],
    hint: 'Official times use the 24-hour clock: 14:30 = vierzehn Uhr dreißig. In speech you will also hear "halb drei" (= 2:30, "half to three").',
  }
}

/* ---------------- Cases ---------------- */

export const CASES = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'] as const
export type CaseName = (typeof CASES)[number]
export const CASE_COLS = ['der (m)', 'die (f)', 'das (n)', 'Plural'] as const

export const definite: Record<CaseName, [string, string, string, string]> = {
  Nominativ: ['der', 'die', 'das', 'die'],
  Akkusativ: ['den', 'die', 'das', 'die'],
  Dativ: ['dem', 'der', 'dem', 'den (+n)'],
  Genitiv: ['des (+s)', 'der', 'des (+s)', 'der'],
}

/** Plural has no indefinite article; "kein" shows the plural endings. */
export const indefinite: Record<CaseName, [string, string, string, string]> = {
  Nominativ: ['ein', 'eine', 'ein', '— (keine)'],
  Akkusativ: ['einen', 'eine', 'ein', '— (keine)'],
  Dativ: ['einem', 'einer', 'einem', '— (keinen)'],
  Genitiv: ['eines (+s)', 'einer', 'eines (+s)', '— (keiner)'],
}

export const caseInfo: Record<CaseName, { question: string; job: string; example: { de: string; en: string }; triggers: string }> = {
  Nominativ: {
    question: 'Wer? Was? (who/what does it)',
    job: 'The subject: the person or thing doing the action.',
    example: { de: 'Der Kollege kommt um neun.', en: 'The colleague comes at nine.' },
    triggers: 'After sein, werden, bleiben: Das ist der Chef.',
  },
  Akkusativ: {
    question: 'Wen? Was? (whom/what is acted on)',
    job: 'The direct object. Only the masculine changes: der → den, ein → einen.',
    example: { de: 'Ich habe einen Termin.', en: 'I have an appointment.' },
    triggers: 'durch, für, gegen, ohne, um; most verbs with an object (haben, brauchen, suchen).',
  },
  Dativ: {
    question: 'Wem? (to/for whom)',
    job: 'The indirect object: who receives or benefits.',
    example: { de: 'Ich schicke dem Kunden die Rechnung.', en: 'I send the customer the invoice.' },
    triggers: 'aus, bei, mit, nach, seit, von, zu; verbs like helfen, danken, gefallen.',
  },
  Genitiv: {
    question: 'Wessen? (whose)',
    job: 'Possession. Common in writing and official letters; in speech people often use "von" + Dativ.',
    example: { de: 'Das ist das Büro der Teamleiterin.', en: "That is the team lead's office." },
    triggers: 'wegen, trotz, während (in everyday speech often with Dativ).',
  },
}

export const twoWayPrepositions = 'an, auf, hinter, in, neben, über, unter, vor, zwischen: Akkusativ for movement towards (Wohin? Ich lege das Handy auf den Tisch), Dativ for location (Wo? Das Handy liegt auf dem Tisch).'

export interface CaseQuizItem {
  sentence: string
  /** options[0] is correct */
  options: string[]
  en: string
  explain: string
}

export const caseQuiz: CaseQuizItem[] = [
  { sentence: 'Ich habe ___ Termin um 10 Uhr.', options: ['einen', 'ein', 'einem', 'eines'], en: 'I have an appointment at 10.', explain: 'Akkusativ, masculine (der Termin): ein → einen.' },
  { sentence: 'Ich arbeite mit ___ Kollegin zusammen.', options: ['der', 'die', 'den', 'dem'], en: 'I work together with the (female) colleague.', explain: '"mit" always takes Dativ; feminine die → der.' },
  { sentence: '___ Chef ist heute im Homeoffice.', options: ['Der', 'Den', 'Dem', 'Des'], en: 'The boss is working from home today.', explain: 'The subject is Nominativ: der Chef.' },
  { sentence: 'Kannst du mir ___ Datei schicken?', options: ['die', 'der', 'den', 'das'], en: 'Can you send me the file?', explain: 'Direct object (Akkusativ), feminine: die stays die.' },
  { sentence: 'Ich fahre mit ___ Bus zur Arbeit.', options: ['dem', 'den', 'der', 'das'], en: 'I take the bus to work.', explain: '"mit" + Dativ; masculine der → dem.' },
  { sentence: 'Das ist das Büro ___ Teamleiterin.', options: ['der', 'die', 'des', 'den'], en: "That is the team lead's office.", explain: 'Genitiv (whose office?), feminine: die → der.' },
  { sentence: 'Wir brauchen ___ neues Passwort.', options: ['ein', 'einen', 'einem', 'eine'], en: 'We need a new password.', explain: 'Akkusativ, neuter (das Passwort): ein stays ein.' },
  { sentence: 'Ich gebe ___ Kunden die Rechnung.', options: ['dem', 'den', 'der', 'des'], en: 'I give the customer the invoice.', explain: 'Who receives it? Dativ, masculine: dem Kunden (Kunde adds -n).' },
  { sentence: 'Die Pflegekraft spricht mit ___ Patienten.', options: ['den', 'die', 'der', 'dem'], en: 'The nurse talks with the patients.', explain: '"mit" + Dativ plural: die → den, and the noun ends in -n.' },
  { sentence: 'Für ___ Projekt brauchen wir mehr Zeit.', options: ['das', 'dem', 'des', 'der'], en: 'We need more time for the project.', explain: '"für" always takes Akkusativ; neuter das stays das.' },
  { sentence: 'Wegen ___ Streiks fährt heute keine S-Bahn.', options: ['des', 'dem', 'den', 'der'], en: 'Because of the strike, no S-Bahn is running today.', explain: '"wegen" + Genitiv (in writing): der Streik → des Streiks.' },
  { sentence: 'Ich wohne seit ___ Monat in Berlin.', options: ['einem', 'einen', 'ein', 'einer'], en: 'I have been living in Berlin for a month.', explain: '"seit" + Dativ, masculine: ein → einem.' },
]

/* ---------------- Sounds ---------------- */

export interface SoundItem {
  id: string
  label: string
  /** How it sounds, in plain English. */
  sound: string
  examples: { de: string; en: string }[]
  /** A tip aimed at Indian learners. */
  tip: string
}

export const sounds: SoundItem[] = [
  { id: 'ae', label: 'ä', sound: 'Like "e" in "bed"; when long, like "ai" in "air".', examples: [{ de: 'Käse', en: 'cheese' }, { de: 'Äpfel', en: 'apples' }, { de: 'Mädchen', en: 'girl' }], tip: 'It is never an "a". Think of the vowel in Hindi "है" said a little longer.' },
  { id: 'oe', label: 'ö', sound: 'Say "e" (as in "say") but round your lips as if for "o".', examples: [{ de: 'schön', en: 'beautiful' }, { de: 'Köln', en: 'Cologne' }, { de: 'hören', en: 'to hear' }], tip: 'Keep your tongue where it is for "e" and only move your lips. Saying "o" or "e" alone changes the word.' },
  { id: 'ue', label: 'ü', sound: 'Say "ee" but round your lips tightly as if for "oo".', examples: [{ de: 'über', en: 'over, about' }, { de: 'Tür', en: 'door' }, { de: 'München', en: 'Munich' }], tip: '"Tür" is not "tour". Hold an "ee" (ई) and push your lips forward.' },
  { id: 'sz', label: 'ß', sound: 'A sharp "s", the same as "ss".', examples: [{ de: 'Straße', en: 'street' }, { de: 'groß', en: 'big' }, { de: 'heißen', en: 'to be called' }], tip: 'It looks like a "B" but is always an "s". In Switzerland it is written "ss" (Strasse).' },
  { id: 'ei', label: 'ei', sound: 'Like English "eye" (ऐ).', examples: [{ de: 'Arbeit', en: 'work' }, { de: 'mein', en: 'my' }, { de: 'Zeit', en: 'time' }], tip: 'ei vs ie: say the English name of the second letter. ei → "eye" (i), ie → "ee" (e).' },
  { id: 'ie', label: 'ie', sound: 'A long "ee" (ई).', examples: [{ de: 'Miete', en: 'rent' }, { de: 'Brief', en: 'letter' }, { de: 'sieben', en: 'seven' }], tip: 'Mixing ei and ie changes the word: "Wein" (wine) vs "Wien" (Vienna), "Leid" (sorrow) vs "Lied" (song).' },
  { id: 'eu', label: 'eu / äu', sound: 'Like "oy" in "boy".', examples: [{ de: 'heute', en: 'today' }, { de: 'Deutsch', en: 'German' }, { de: 'Häuser', en: 'houses' }], tip: '"Deutsch" sounds like "doych", never "dew-tsch".' },
  { id: 'ich', label: 'ch (ich)', sound: 'After e, i, ä, ö, ü, ei, eu and consonants: a soft hiss, like the "h" in "huge" whispered strongly.', examples: [{ de: 'ich', en: 'I' }, { de: 'nicht', en: 'not' }, { de: 'sprechen', en: 'to speak' }], tip: 'It is not "sh" and not "k". Smile slightly and breathe out through a narrow gap: "ish" softened.' },
  { id: 'ach', label: 'ch (ach)', sound: 'After a, o, u, au: a rough sound at the back of the throat.', examples: [{ de: 'acht', en: 'eight' }, { de: 'Buch', en: 'book' }, { de: 'auch', en: 'also' }], tip: 'You already know this sound: it is the Urdu/Hindi "ख़" in "ख़बर" or "ख़ुश".' },
  { id: 'sch', label: 'sch', sound: 'Like English "sh" (श).', examples: [{ de: 'Schule', en: 'school' }, { de: 'schnell', en: 'fast' }, { de: 'Tisch', en: 'table' }], tip: 'Easy for Indian learners: "sch" = श.' },
  { id: 'spst', label: 'sp / st', sound: 'At the start of a word or word part: "shp" and "sht". Elsewhere a normal s-p, s-t.', examples: [{ de: 'sprechen', en: 'to speak' }, { de: 'Stadt', en: 'city' }, { de: 'verstehen', en: 'to understand' }], tip: '"Straße" is "shtrah-se". But in "Fenster" or "ist" the st stays s-t.' },
  { id: 'z', label: 'z', sound: 'Always "ts" as in "cats".', examples: [{ de: 'Zeit', en: 'time' }, { de: 'zehn', en: 'ten' }, { de: 'Zug', en: 'train' }], tip: 'Never an English "z": "Zug" is "tsook", "zehn" is "tsayn".' },
  { id: 'w', label: 'w', sound: 'Like English "v".', examples: [{ de: 'Wasser', en: 'water' }, { de: 'wohnen', en: 'to live' }, { de: 'Wien', en: 'Vienna' }], tip: 'Touch your top teeth to your lower lip: a clear "v". Hindi "व" said as "v", not as English "w".' },
  { id: 'v', label: 'v', sound: 'Usually like English "f". In borrowed words like Visum, Video, November it is a "v".', examples: [{ de: 'Vater', en: 'father' }, { de: 'viel', en: 'much' }, { de: 'vier', en: 'four' }], tip: '"vier" (four) sounds like "feer". The Visum you apply for is said "VEE-zoom".' },
  { id: 'j', label: 'j', sound: 'Like English "y" (य).', examples: [{ de: 'ja', en: 'yes' }, { de: 'Jahr', en: 'year' }, { de: 'jetzt', en: 'now' }], tip: '"Januar" is "YAH-nu-ar". Only English loanwords like "Job" keep the English j.' },
  { id: 'r', label: 'r', sound: 'At the start of a syllable: a soft r at the back of the throat, close to French r.', examples: [{ de: 'rot', en: 'red' }, { de: 'Reise', en: 'trip' }, { de: 'Brot', en: 'bread' }], tip: 'Close to Urdu/Hindi "ग़" (as in ग़लत), but softer. A rolled tongue-tip r (र) is also understood and common in Bavaria and Switzerland.' },
  { id: 'er', label: 'final -er', sound: 'At the end of a word, -er sounds like a short "uh" (a light a).', examples: [{ de: 'Lehrer', en: 'teacher' }, { de: 'besser', en: 'better' }, { de: 'Mutter', en: 'mother' }], tip: 'Do not pronounce a hard r: "Lehrer" ≈ "LAY-ruh", "Computer" ≈ "kom-PYOO-tuh".' },
  { id: 's', label: 's + vowel', sound: 'Before a vowel, s sounds like English "z".', examples: [{ de: 'Sonne', en: 'sun' }, { de: 'sieben', en: 'seven' }, { de: 'Reise', en: 'trip' }], tip: '"sieben" is "ZEE-ben". In much of southern Germany, Austria and Switzerland it stays a softer s.' },
  { id: 'final', label: 'final b / d / g', sound: 'At the end of a word they become p / t / k.', examples: [{ de: 'Tag', en: 'day' }, { de: 'Hand', en: 'hand' }, { de: 'gelb', en: 'yellow' }], tip: '"Tag" sounds like "tahk", "Hand" like "hant". Final -ig is usually said like "-ich": zwanzig, wichtig.' },
]

/* ---------------- Verbs ---------------- */

export const PERSONS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'] as const

export interface Verb {
  inf: string
  en: string
  kind: 'irregular' | 'modal' | 'regular' | 'stem change'
  /** ich, du, er/sie/es, wir, ihr, sie/Sie */
  present: [string, string, string, string, string, string]
  partizip: string
  aux: 'haben' | 'sein'
  example: { de: string; en: string }
  note?: string
}

export const verbs: Verb[] = [
  { inf: 'sein', en: 'to be', kind: 'irregular', present: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], partizip: 'gewesen', aux: 'sein', example: { de: 'Ich bin Softwareentwickler.', en: 'I am a software developer.' } },
  { inf: 'haben', en: 'to have', kind: 'irregular', present: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], partizip: 'gehabt', aux: 'haben', example: { de: 'Hast du morgen Zeit?', en: 'Do you have time tomorrow?' } },
  { inf: 'werden', en: 'to become; future', kind: 'irregular', present: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'], partizip: 'geworden', aux: 'sein', example: { de: 'Es wird heute spät.', en: 'It will be late today.' }, note: 'Also builds the future tense: Ich werde anrufen.' },
  { inf: 'können', en: 'can, to be able to', kind: 'modal', present: ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'], partizip: 'gekonnt', aux: 'haben', example: { de: 'Können Sie das bitte wiederholen?', en: 'Can you repeat that, please?' } },
  { inf: 'müssen', en: 'must, to have to', kind: 'modal', present: ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'], partizip: 'gemusst', aux: 'haben', example: { de: 'Ich muss mich anmelden.', en: 'I have to register.' } },
  { inf: 'wollen', en: 'to want', kind: 'modal', present: ['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'], partizip: 'gewollt', aux: 'haben', example: { de: 'Wir wollen in München wohnen.', en: 'We want to live in Munich.' }, note: '"Ich will" is direct; "ich möchte" is the polite choice.' },
  { inf: 'dürfen', en: 'may, to be allowed to', kind: 'modal', present: ['darf', 'darfst', 'darf', 'dürfen', 'dürft', 'dürfen'], partizip: 'gedurft', aux: 'haben', example: { de: 'Darf ich kurz stören?', en: 'May I interrupt for a moment?' } },
  { inf: 'sollen', en: 'should, to be supposed to', kind: 'modal', present: ['soll', 'sollst', 'soll', 'sollen', 'sollt', 'sollen'], partizip: 'gesollt', aux: 'haben', example: { de: 'Soll ich das Protokoll schreiben?', en: 'Should I write the minutes?' } },
  { inf: 'mögen', en: 'to like', kind: 'modal', present: ['mag', 'magst', 'mag', 'mögen', 'mögt', 'mögen'], partizip: 'gemocht', aux: 'haben', example: { de: 'Ich mag mein Team.', en: 'I like my team.' } },
  { inf: 'möchten', en: 'would like', kind: 'modal', present: ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'], partizip: 'gemocht', aux: 'haben', example: { de: 'Ich möchte einen Termin vereinbaren.', en: 'I would like to make an appointment.' }, note: 'A polite form of mögen. For the past, people say "wollte": Ich wollte anrufen.' },
  { inf: 'gehen', en: 'to go (on foot)', kind: 'irregular', present: ['gehe', 'gehst', 'geht', 'gehen', 'geht', 'gehen'], partizip: 'gegangen', aux: 'sein', example: { de: 'Wir gehen in die Kantine.', en: 'We are going to the canteen.' } },
  { inf: 'kommen', en: 'to come', kind: 'irregular', present: ['komme', 'kommst', 'kommt', 'kommen', 'kommt', 'kommen'], partizip: 'gekommen', aux: 'sein', example: { de: 'Ich komme aus Indien.', en: 'I come from India.' } },
  { inf: 'fahren', en: 'to drive, to travel', kind: 'stem change', present: ['fahre', 'fährst', 'fährt', 'fahren', 'fahrt', 'fahren'], partizip: 'gefahren', aux: 'sein', example: { de: 'Sie fährt mit der S-Bahn.', en: 'She takes the S-Bahn.' }, note: 'With an object ("das Auto fahren") the perfect uses haben.' },
  { inf: 'sprechen', en: 'to speak', kind: 'stem change', present: ['spreche', 'sprichst', 'spricht', 'sprechen', 'sprecht', 'sprechen'], partizip: 'gesprochen', aux: 'haben', example: { de: 'Sprechen Sie Englisch?', en: 'Do you speak English?' } },
  { inf: 'essen', en: 'to eat', kind: 'stem change', present: ['esse', 'isst', 'isst', 'essen', 'esst', 'essen'], partizip: 'gegessen', aux: 'haben', example: { de: 'Ich esse kein Fleisch.', en: "I don't eat meat." } },
  { inf: 'nehmen', en: 'to take', kind: 'stem change', present: ['nehme', 'nimmst', 'nimmt', 'nehmen', 'nehmt', 'nehmen'], partizip: 'genommen', aux: 'haben', example: { de: 'Ich nehme den Zug um acht.', en: "I'm taking the eight o'clock train." } },
  { inf: 'geben', en: 'to give', kind: 'stem change', present: ['gebe', 'gibst', 'gibt', 'geben', 'gebt', 'geben'], partizip: 'gegeben', aux: 'haben', example: { de: 'Es gibt ein Problem mit dem Server.', en: 'There is a problem with the server.' }, note: '"Es gibt" = "there is / there are".' },
  { inf: 'sehen', en: 'to see', kind: 'stem change', present: ['sehe', 'siehst', 'sieht', 'sehen', 'seht', 'sehen'], partizip: 'gesehen', aux: 'haben', example: { de: 'Wir sehen uns morgen.', en: 'See you tomorrow.' } },
  { inf: 'lesen', en: 'to read', kind: 'stem change', present: ['lese', 'liest', 'liest', 'lesen', 'lest', 'lesen'], partizip: 'gelesen', aux: 'haben', example: { de: 'Er liest den Vertrag genau.', en: 'He reads the contract carefully.' } },
  { inf: 'wissen', en: 'to know (a fact)', kind: 'irregular', present: ['weiß', 'weißt', 'weiß', 'wissen', 'wisst', 'wissen'], partizip: 'gewusst', aux: 'haben', example: { de: 'Ich weiß es leider nicht.', en: "Sorry, I don't know." }, note: 'For knowing people or places use "kennen".' },
  { inf: 'arbeiten', en: 'to work', kind: 'regular', present: ['arbeite', 'arbeitest', 'arbeitet', 'arbeiten', 'arbeitet', 'arbeiten'], partizip: 'gearbeitet', aux: 'haben', example: { de: 'Ich arbeite als Pflegefachkraft.', en: 'I work as a nurse.' }, note: 'Stem ends in -t, so add -e-: du arbeitest, er arbeitet.' },
  { inf: 'machen', en: 'to do, to make', kind: 'regular', present: ['mache', 'machst', 'macht', 'machen', 'macht', 'machen'], partizip: 'gemacht', aux: 'haben', example: { de: 'Was machst du am Wochenende?', en: 'What are you doing at the weekend?' } },
  { inf: 'wohnen', en: 'to live (reside)', kind: 'regular', present: ['wohne', 'wohnst', 'wohnt', 'wohnen', 'wohnt', 'wohnen'], partizip: 'gewohnt', aux: 'haben', example: { de: 'Ich wohne in Stuttgart.', en: 'I live in Stuttgart.' } },
  { inf: 'lernen', en: 'to learn', kind: 'regular', present: ['lerne', 'lernst', 'lernt', 'lernen', 'lernt', 'lernen'], partizip: 'gelernt', aux: 'haben', example: { de: 'Ich lerne jeden Tag Deutsch.', en: 'I learn German every day.' } },
  { inf: 'schlafen', en: 'to sleep', kind: 'stem change', present: ['schlafe', 'schläfst', 'schläft', 'schlafen', 'schlaft', 'schlafen'], partizip: 'geschlafen', aux: 'haben', example: { de: 'Hast du gut geschlafen?', en: 'Did you sleep well?' } },
  { inf: 'treffen', en: 'to meet', kind: 'stem change', present: ['treffe', 'triffst', 'trifft', 'treffen', 'trefft', 'treffen'], partizip: 'getroffen', aux: 'haben', example: { de: 'Wir treffen uns um zwei im Besprechungsraum.', en: "We're meeting at two in the meeting room." } },
]

/** Check a typed digit answer against a drill, forgiving the usual ways of writing it. */
export function checkDigits(drill: Drill, input: string): boolean {
  const raw = input.trim().replace(/€|eur(o)?/gi, '').replace(/\s+/g, '')
  if (!raw) return false
  if (drill.kind === 'number') return raw.replace(/[.,']/g, '') === drill.value
  if (drill.kind === 'phone') return raw.replace(/[^0-9]/g, '') === drill.value
  if (drill.kind === 'price') {
    let euros: string
    let cents = '00'
    const m = raw.match(/^([0-9.']*?)[,.](\d{1,2})$/)
    if (m) {
      euros = m[1]!.replace(/[.']/g, '')
      cents = m[2]!.padEnd(2, '0')
    } else euros = raw.replace(/[.,']/g, '')
    if (!/^\d+$/.test(euros || '0')) return false
    return String(Number(euros || '0') * 100 + Number(cents)) === drill.value
  }
  const t = raw.match(/^(\d{1,2})(?:[:.h])?(\d{2})(?:uhr)?$/i)
  if (!t) return false
  return String(Number(t[1]) * 60 + Number(t[2])) === drill.value
}

export function checkWords(drill: Drill, input: string): boolean {
  const a = normaliseWords(input)
  return a.length > 0 && drill.acceptWords.includes(a)
}
