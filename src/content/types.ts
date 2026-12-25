/**
 * Content model for Kommpass. Every piece of German in the app lives in typed data files under src/content,
 * so it can be checked by tests (tests/content.test.ts) and reviewed in one place.
 */

export type Level = 'A1' | 'A2' | 'B1' | 'B2'

/** A German phrase with its English meaning. `hi` is an optional short Hindi hint (Devanagari). */
export interface Phrase {
  de: string
  en: string
  hi?: string
  /** Optional note, e.g. "formal", "Swiss: Grüezi", "used on the phone". */
  note?: string
}

/** A grammar or usage point, shown as a card before the exercises. */
export interface GrammarCard {
  title: string
  /** 1–3 short English paragraphs. Plain text; use **bold** sparingly (rendered). */
  body: string[]
  /** Optional table, e.g. a conjugation. First row is the header. */
  table?: string[][]
  /** Optional worked examples. */
  examples?: Phrase[]
  /** Optional Hindi one-liner explaining the idea simply. */
  hi?: string
}

/**
 * Exercises.
 * - mcq: pick one; options[0] is ALWAYS the correct one (the app shuffles).
 * - order: build the sentence; `tokens` in the correct order. Punctuation stays attached to its word ("Hause.").
 * - type: free answer; `accept` lists every acceptable answer (compared case- and punctuation-insensitively).
 * - listen: the app speaks `de`, learner picks the meaning; options[0] correct.
 * - speak: learner says `de` aloud (browser speech recognition, scored by similarity).
 */
export type Exercise =
  | { kind: 'mcq'; prompt: string; options: string[]; explain: string }
  | { kind: 'order'; prompt: string; tokens: string[]; en: string; explain: string }
  | { kind: 'type'; prompt: string; accept: string[]; explain: string; hint?: string }
  | { kind: 'listen'; de: string; options: string[]; explain: string }
  | { kind: 'speak'; de: string; en: string }

export interface Lesson {
  /** Unique, url-safe, e.g. "a1-greetings". */
  slug: string
  level: Level
  /** Unit name the lesson belongs to, e.g. "First contact". */
  unit: string
  title: string
  /** One line: what you can do after this lesson ("Introduce yourself at work"). */
  goal: string
  /** Why this matters for someone moving to Germany / Switzerland for work. One or two sentences. */
  why: string
  /** Tags drive filtering: "work", "daily", "it", "nursing", "engineering", "hospitality", "exam", "swiss". */
  tags: string[]
  phrases: Phrase[]
  grammar: GrammarCard[]
  exercises: Exercise[]
  /** Optional cultural/workplace tip ("In Germany you shake hands and say your surname."). */
  culture?: string
}

/* ---------------- Vocabulary ---------------- */

export type Gender = 'der' | 'die' | 'das'

export interface Word {
  /** Base form WITHOUT article, e.g. "Bewerbung", "arbeiten". */
  de: string
  en: string
  /** For nouns only. */
  gender?: Gender
  /** Plural form for nouns ("Bewerbungen"); "—" if none in common use. */
  plural?: string
  pos: 'noun' | 'verb' | 'adj' | 'adv' | 'phrase' | 'other'
  example?: Phrase
}

export interface Deck {
  slug: string
  title: string
  /** "it", "nursing", "engineering", "hospitality", "office", "daily", "bureaucracy", "swiss" */
  track: string
  level: Level
  blurb: string
  words: Word[]
}

/* ---------------- Work studio ---------------- */

/** A branching role-play. Each node is a line from the other person; the learner picks a reply. */
export interface RolePlayNode {
  id: string
  /** What the other person says (German) and its meaning. */
  line: Phrase
  /** Learner's options. `next` is a node id, or "end". `good` false marks an inappropriate/incorrect reply. */
  replies: { de: string; en: string; good: boolean; feedback: string; next: string }[]
}

export interface RolePlay {
  slug: string
  title: string
  /** Where it happens ("Video interview with a Munich IT company"). */
  setting: string
  level: Level
  track: string
  /** Who the other person is ("Frau Becker, HR"). */
  partner: string
  start: string
  nodes: RolePlayNode[]
  /** Useful phrases to review afterwards. */
  takeaways: Phrase[]
}

/** A fill-in template for emails/letters. `{placeholder}` marks a field the learner fills in. */
export interface WritingTemplate {
  slug: string
  title: string
  level: Level
  situation: string
  /** German template with {fields}. */
  template: string
  fields: { key: string; label: string; example: string }[]
  /** English gloss of the whole text. */
  en: string
  tips: string[]
}

export interface InterviewQuestion {
  de: string
  en: string
  /** A model answer the learner can adapt (German) and its meaning. */
  model: Phrase
  tip: string
  track: string
}

/* ---------------- Exams ---------------- */

export interface ExamTask {
  /** Lesen, Hören, Schreiben, Sprechen */
  part: 'Lesen' | 'Hören' | 'Schreiben' | 'Sprechen'
  /** Text the learner reads, or (for Hören) the script the app speaks. */
  text: string
  question: string
  /** options[0] correct (shuffled by the app). For Schreiben/Sprechen leave options empty and give `model`. */
  options: string[]
  explain: string
  model?: string
}

export interface ExamSet {
  slug: string
  level: Level
  title: string
  /** Note that this is practice in the style of the exams, not an official paper. */
  note: string
  tasks: ExamTask[]
}

export interface ExamInfo {
  /** "Goethe-Zertifikat", "telc Deutsch", "ÖSD" */
  name: string
  levels: string
  parts: string
  /** Who accepts it / when people use it. Keep claims general and sourced. */
  use: string
  url: string
}

/* ---------------- Germany hub ---------------- */

export interface Source {
  label: string
  url: string
}

export interface GuideSection {
  heading: string
  /** Paragraphs, plain text (supports **bold**). */
  body: string[]
  /** Optional step list. */
  steps?: string[]
  /** Optional German words you will meet here. */
  words?: Phrase[]
}

export interface Guide {
  slug: string
  title: string
  /** "Before you go", "First weeks", "Work life", "Money", "Switzerland" */
  category: string
  country: 'DE' | 'CH' | 'both'
  summary: string
  sections: GuideSection[]
  sources: Source[]
  /** ISO date the facts were last checked against the sources. */
  checked: string
}

export interface ChecklistItem {
  id: string
  /** "Before you fly", "Week 1", "Month 1" */
  phase: string
  title: string
  detail: string
  guide?: string
  country: 'DE' | 'CH' | 'both'
}
