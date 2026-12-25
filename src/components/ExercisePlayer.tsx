import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Exercise } from '@/content/types'
import { isAccepted, shuffled, speechMatch, type MatchLevel } from '@/lib/match'
import { listenOnce, onVoicesChanged, recognitionSupported, speak, ttsSupport } from '@/lib/speech'
import { load } from '@/lib/store'
import { Speak } from './Speak'

/** Keyboard handlers a single exercise can register while it is waiting for an answer. */
interface Keys {
  enter?: () => void
  digit?: (n: number) => void
}

interface Outcome {
  correct: boolean
  /** The right answer, shown when the learner got it wrong. */
  answer?: string
  /** Extra line under the verdict (e.g. what speech recognition heard). */
  note?: string
  /** Speak exercises can be retried. */
  retry?: boolean
}

interface KindProps<E extends Exercise> {
  ex: E
  seed: string
  locked: boolean
  outcome: Outcome | null
  onAnswer: (o: Outcome) => void
  bind: (k: Keys) => void
}

export interface ExercisePlayerProps {
  exercises: Exercise[]
  /** Makes option order stable for a given lesson. */
  seed: string
  onFinish: (score: number, results: boolean[]) => void
  /** Shows an "I don't know" button (placement). Counts as wrong. */
  allowSkip?: boolean
  /** Hide explanations (placement keeps feedback short). */
  label?: string
}

export function ExercisePlayer({ exercises, seed, onFinish, allowSkip = false, label = 'Practice' }: ExercisePlayerProps) {
  const [index, setIndex] = useState(0)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [results, setResults] = useState<boolean[]>([])
  const keys = useRef<Keys>({})
  const nextRef = useRef<HTMLButtonElement>(null)
  const total = exercises.length
  const ex = exercises[index]

  const bind = useCallback((k: Keys) => {
    keys.current = k
  }, [])

  const answer = useCallback((o: Outcome) => setOutcome(o), [])

  const next = useCallback(() => {
    if (!outcome) return
    const all = [...results, outcome.correct]
    if (index + 1 >= total) {
      onFinish(all.filter(Boolean).length / Math.max(1, total), all)
      return
    }
    setResults(all)
    setOutcome(null)
    keys.current = {}
    setIndex((i) => i + 1)
  }, [outcome, results, index, total, onFinish])

  const retry = useCallback(() => {
    setOutcome(null)
  }, [])

  useEffect(() => {
    if (outcome) nextRef.current?.focus({ preventScroll: true })
  }, [outcome])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      const tag = t?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return
      if (e.key === 'Enter') {
        if (tag === 'BUTTON' || tag === 'A') return // the focused control handles Enter itself
        e.preventDefault()
        if (outcome) next()
        else keys.current.enter?.()
      } else if (!outcome && /^[1-9]$/.test(e.key)) {
        keys.current.digit?.(Number(e.key))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [outcome, next])

  if (!ex) return null
  const kindSeed = `${seed}:${index}`
  const props = { seed: kindSeed, locked: outcome !== null, outcome, onAnswer: answer, bind }
  const progress = (index + (outcome ? 1 : 0)) / total

  return (
    <section aria-label={label} className="mx-auto flex w-full max-w-2xl flex-col">
      <div className="mb-6 flex items-center gap-4">
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index + (outcome ? 1 : 0)}
        >
          <motion.div className="h-full rounded-full bg-yellow" initial={false} animate={{ width: `${Math.max(4, progress * 100)}%` }} transition={{ type: 'spring', stiffness: 140, damping: 22 }} />
        </div>
        <p className="display min-w-[3.5rem] text-right text-sm font-semibold tabular-nums text-ink-2">
          {index + 1} / {total}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {ex.kind === 'mcq' && <Choice ex={ex} {...props} />}
          {ex.kind === 'order' && <Order ex={ex} {...props} />}
          {ex.kind === 'type' && <TypeIt ex={ex} {...props} />}
          {ex.kind === 'listen' && <Listen ex={ex} {...props} />}
          {ex.kind === 'speak' && <SpeakIt ex={ex} {...props} />}
          {allowSkip && !outcome && (
            <button type="button" className="btn btn-ghost mt-4 w-full" onClick={() => answer({ correct: false, answer: correctText(ex) })}>
              I don’t know
            </button>
          )}
        </motion.div>
      </AnimatePresence>

      <div aria-live="polite" className="sr-only">
        {outcome ? `${outcome.correct ? 'Correct' : 'Not quite'}. ${outcome.answer ? `Answer: ${outcome.answer}.` : ''} ${explainOf(ex)}` : ''}
      </div>

      <AnimatePresence>
        {outcome && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className={`sticky bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-10 mt-6 rounded-[1.25rem] border-2 p-5 md:bottom-4 ${
              outcome.correct ? 'border-green bg-[color-mix(in_oklab,var(--green)_12%,var(--surface))]' : 'border-red bg-[color-mix(in_oklab,var(--red)_10%,var(--surface))]'
            }`}
          >
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${outcome.correct ? 'bg-green' : 'bg-red'} text-on-accent`}>
                {outcome.correct ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className={`display text-xl font-semibold ${outcome.correct ? 'text-green' : 'text-red'}`}>{outcome.correct ? 'Correct' : 'Not quite'}</h3>
                {outcome.answer && !outcome.correct && (
                  <p className="mt-1 break-words text-ink">
                    <span className="text-muted">Answer: </span>
                    <span lang="de" className="font-semibold">{outcome.answer}</span>
                  </p>
                )}
                {outcome.note && <p className="mt-1 break-words text-ink-2">{outcome.note}</p>}
                {explainOf(ex) && <p className="mt-2 break-words text-sm leading-relaxed text-ink-2">{explainOf(ex)}</p>}
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
              {outcome.retry && (
                <button type="button" className="btn btn-ghost min-h-12" onClick={retry}>
                  Try again
                </button>
              )}
              <button ref={nextRef} type="button" className="btn btn-primary min-h-12 sm:min-w-40" onClick={next}>
                {index + 1 >= total ? 'Finish' : 'Next'}
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function explainOf(ex: Exercise): string {
  return ex.kind === 'speak' ? '' : ex.explain
}

function correctText(ex: Exercise): string {
  switch (ex.kind) {
    case 'mcq':
    case 'listen':
      return ex.options[0] ?? ''
    case 'order':
      return ex.tokens.join(' ')
    case 'type':
      return ex.accept[0] ?? ''
    case 'speak':
      return ex.de
  }
}

/* ---------- shared pieces ---------- */

function Prompt({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <div className="mb-5">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display mt-2 break-words text-2xl font-semibold leading-snug md:text-3xl">{children}</h2>
    </div>
  )
}

function Options({ options, seed, locked, outcome, onPick, bind }: { options: string[]; seed: string; locked: boolean; outcome: Outcome | null; onPick: (opt: string) => void; bind: (k: Keys) => void }) {
  const order = useMemo(() => shuffled(options, seed), [options, seed])
  const [picked, setPicked] = useState<string | null>(null)
  const correct = options[0]
  const pick = useCallback(
    (opt: string) => {
      if (locked) return
      setPicked(opt)
      onPick(opt)
    },
    [locked, onPick],
  )
  useEffect(() => {
    if (!outcome) setPicked(null)
  }, [outcome])
  useEffect(() => {
    bind({ digit: (n) => order[n - 1] !== undefined && pick(order[n - 1]!) })
  }, [bind, order, pick])
  return (
    <div role="group" aria-label="Answer choices" className="grid gap-3">
      {order.map((opt, i) => {
        const isRight = locked && opt === correct
        const isWrong = locked && opt === picked && opt !== correct
        return (
          <button
            key={opt}
            type="button"
            disabled={locked && !isRight && !isWrong}
            aria-pressed={picked === opt}
            onClick={() => pick(opt)}
            className={`group flex min-h-14 w-full items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left text-base transition md:text-lg ${
              isRight
                ? 'border-green bg-[color-mix(in_oklab,var(--green)_12%,var(--surface))]'
                : isWrong
                  ? 'border-red bg-[color-mix(in_oklab,var(--red)_10%,var(--surface))]'
                  : 'border-line bg-surface hover:border-ink/40 hover:bg-surface-2 disabled:opacity-50'
            }`}
          >
            <span aria-hidden="true" className="display flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line text-sm font-semibold text-muted group-hover:border-ink/40">
              {i + 1}
            </span>
            <span lang="de" className="min-w-0 flex-1 break-words font-medium">
              {opt}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- mcq ---------- */

function Choice({ ex, seed, locked, outcome, onAnswer, bind }: KindProps<Extract<Exercise, { kind: 'mcq' }>>) {
  const onPick = useCallback((opt: string) => onAnswer({ correct: opt === ex.options[0], answer: ex.options[0] }), [ex, onAnswer])
  return (
    <div>
      <Prompt eyebrow="Choose the answer">
        <span lang="de">{ex.prompt}</span>
      </Prompt>
      <Options options={ex.options} seed={seed} locked={locked} outcome={outcome} onPick={onPick} bind={bind} />
    </div>
  )
}

/* ---------- order ---------- */

function Order({ ex, seed, locked, outcome, onAnswer, bind }: KindProps<Extract<Exercise, { kind: 'order' }>>) {
  // Each token gets a stable id so repeated words ("die … die") stay distinct.
  const bank = useMemo(() => {
    const items = ex.tokens.map((t, i) => ({ id: i, text: t }))
    let mixed = shuffled(items, seed)
    if (mixed.length > 1 && mixed.every((m, i) => m.text === ex.tokens[i])) mixed = [...mixed.slice(1), mixed[0]!]
    return mixed
  }, [ex, seed])
  const [placed, setPlaced] = useState<number[]>([])
  useEffect(() => {
    if (!outcome) setPlaced([])
  }, [outcome])
  const complete = placed.length === ex.tokens.length
  const check = useCallback(() => {
    if (!complete || locked) return
    const built = placed.map((id) => ex.tokens[id]).join(' ')
    onAnswer({ correct: built === ex.tokens.join(' '), answer: ex.tokens.join(' ') })
  }, [complete, locked, placed, ex, onAnswer])
  useEffect(() => bind({ enter: check }), [bind, check])

  return (
    <div>
      <Prompt eyebrow="Build the sentence">{ex.prompt}</Prompt>
      <p className="-mt-3 mb-5 text-ink-2">“{ex.en}”</p>
      <div
        role="group"
        aria-label="Your sentence"
        className={`flex min-h-[4.5rem] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3 ${locked ? (outcome?.correct ? 'border-green' : 'border-red') : 'border-line'}`}
      >
        {placed.length === 0 && <span className="px-2 text-sm text-muted">Tap the words below in the right order.</span>}
        {placed.map((id) => (
          <motion.button
            layout
            key={id}
            type="button"
            disabled={locked}
            onClick={() => setPlaced((p) => p.filter((x) => x !== id))}
            aria-label={`Remove ${ex.tokens[id]}`}
            className="min-h-11 rounded-xl bg-ink px-3.5 py-2 text-base font-semibold text-bg"
          >
            <span lang="de">{ex.tokens[id]}</span>
          </motion.button>
        ))}
      </div>
      <div role="group" aria-label="Word bank" className="mt-4 flex flex-wrap gap-2">
        {bank.map((t) => {
          const used = placed.includes(t.id)
          return (
            <button
              key={t.id}
              type="button"
              disabled={used || locked}
              onClick={() => setPlaced((p) => [...p, t.id])}
              className={`min-h-11 rounded-xl border-2 border-ink/80 bg-surface px-3.5 py-2 text-base font-semibold transition hover:bg-surface-2 ${used ? 'invisible' : ''}`}
            >
              <span lang="de">{t.text}</span>
            </button>
          )
        })}
      </div>
      {!locked && (
        <div className="mt-6 flex gap-3">
          <button type="button" className="btn btn-ghost min-h-12" disabled={!placed.length} onClick={() => setPlaced([])}>
            Clear
          </button>
          <button type="button" className="btn btn-primary min-h-12 flex-1" disabled={!complete} onClick={check}>
            Check
          </button>
        </div>
      )}
    </div>
  )
}

/* ---------- type ---------- */

const SPECIAL = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü']

function TypeIt({ ex, locked, outcome, onAnswer }: KindProps<Extract<Exercise, { kind: 'type' }>>) {
  const [value, setValue] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!outcome) {
      setValue('')
      input.current?.focus({ preventScroll: true })
    }
  }, [outcome])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (locked || !value.trim()) return
    onAnswer({ correct: isAccepted(value, ex.accept), answer: ex.accept[0] })
  }
  const insert = (ch: string) => {
    const el = input.current
    if (!el) return
    const start = el.selectionStart ?? value.length
    const end = el.selectionEnd ?? value.length
    const v = value.slice(0, start) + ch + value.slice(end)
    setValue(v)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + ch.length, start + ch.length)
    })
  }
  return (
    <form onSubmit={submit}>
      <Prompt eyebrow="Write it in German">{ex.prompt}</Prompt>
      {ex.hint && <p className="-mt-3 mb-4 text-sm text-muted">Hint: {ex.hint}</p>}
      <label htmlFor="k-answer" className="mb-2 block text-sm font-semibold text-ink-2">
        Your answer
      </label>
      <input
        id="k-answer"
        ref={input}
        lang="de"
        className={`input min-h-14 text-lg ${locked ? (outcome?.correct ? 'border-2 border-green' : 'border-2 border-red') : ''}`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        readOnly={locked}
        enterKeyHint="done"
      />
      {!locked && (
        <>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Special letters">
            {SPECIAL.map((ch) => (
              <button key={ch} type="button" onClick={() => insert(ch)} className="h-10 min-w-10 rounded-lg border border-line bg-surface px-2 font-semibold hover:bg-surface-2" aria-label={`Insert ${ch}`}>
                {ch}
              </button>
            ))}
          </div>
          <button type="submit" className="btn btn-primary mt-6 min-h-12 w-full" disabled={!value.trim()}>
            Check
          </button>
        </>
      )}
    </form>
  )
}

/* ---------- listen ---------- */

function Listen({ ex, seed, locked, outcome, onAnswer, bind }: KindProps<Extract<Exercise, { kind: 'listen' }>>) {
  const [support, setSupport] = useState(() => ttsSupport())
  const [showText, setShowText] = useState(false)
  const played = useRef(false)
  useEffect(() => onVoicesChanged(() => setSupport(ttsSupport())), [])
  useEffect(() => {
    if (support === 'ready' && !played.current) {
      played.current = true
      const t = window.setTimeout(() => void speak(ex.de, load().settings.rate), 350)
      return () => window.clearTimeout(t)
    }
  }, [support, ex.de])
  const onPick = useCallback((opt: string) => onAnswer({ correct: opt === ex.options[0], answer: ex.options[0], note: `You heard: „${ex.de}“` }), [ex, onAnswer])
  return (
    <div>
      <Prompt eyebrow="Listen and choose the meaning">What does it mean?</Prompt>
      <div className="mb-5 flex items-center gap-4 rounded-2xl bg-surface-2 p-4">
        <Speak text={ex.de} size="lg" label="Play the sentence again" />
        <div className="min-w-0 flex-1">
          {support === 'ready' ? (
            showText || locked ? (
              <p lang="de" className="break-words text-lg font-semibold">{ex.de}</p>
            ) : (
              <button type="button" className="text-sm font-semibold text-blue underline-offset-4 hover:underline" onClick={() => setShowText(true)}>
                Show the sentence
              </button>
            )
          ) : (
            <>
              <p lang="de" className="break-words text-lg font-semibold">{ex.de}</p>
              <p className="mt-1 text-sm text-muted">No German voice on this device, so read it instead. You can add one in your system’s text-to-speech settings.</p>
            </>
          )}
        </div>
      </div>
      <Options options={ex.options} seed={seed} locked={locked} outcome={outcome} onPick={onPick} bind={bind} />
    </div>
  )
}

/* ---------- speak ---------- */

const levelText: Record<MatchLevel, string> = {
  match: 'Match: that sounded right.',
  close: 'Close: nearly there.',
  different: 'Different from the sentence.',
}

function SpeakIt({ ex, locked, onAnswer, bind }: KindProps<Extract<Exercise, { kind: 'speak' }>>) {
  const [listening, setListening] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const supported = useMemo(() => recognitionSupported(), [])
  const record = useCallback(async () => {
    if (locked || listening) return
    setProblem(null)
    setListening(true)
    const r = await listenOnce('de-DE')
    setListening(false)
    if (r.ok) {
      const m = speechMatch(r.transcript, ex.de)
      onAnswer({ correct: m.level !== 'different', note: `Heard: „${r.transcript}“ · ${levelText[m.level]} (${Math.round(m.score * 100)}%)`, answer: ex.de, retry: m.level !== 'match' })
    } else if (r.reason === 'denied') setProblem('Microphone access is blocked. Allow it in your browser’s site settings, or say the sentence aloud and continue.')
    else if (r.reason === 'no-speech') setProblem('I didn’t hear anything. Try again, a little closer to the microphone.')
    else if (r.reason === 'unsupported') setProblem('This browser can’t recognise speech. Chrome or Edge can. You can still say it aloud and continue.')
    else setProblem('Speech recognition isn’t available right now (it may need an internet connection). Say it aloud and continue.')
  }, [locked, listening, ex.de, onAnswer])
  const selfCheck = useCallback(() => onAnswer({ correct: true, note: 'Self-checked: you said it aloud.' }), [onAnswer])
  useEffect(() => bind({ enter: supported ? record : selfCheck }), [bind, record, selfCheck, supported])

  return (
    <div>
      <Prompt eyebrow="Say it aloud">
        <span lang="de">{ex.de}</span>
      </Prompt>
      <p className="-mt-3 mb-5 text-ink-2">“{ex.en}”</p>
      <div className="flex flex-col items-center gap-5 rounded-[1.25rem] bg-surface-2 p-6">
        <div className="flex items-center gap-4">
          <Speak text={ex.de} size="lg" label="Hear it first" />
          {supported && (
            <button
              type="button"
              onClick={record}
              disabled={locked}
              aria-label={listening ? 'Listening…' : 'Record yourself'}
              className={`relative flex h-20 w-20 items-center justify-center rounded-full transition ${listening ? 'bg-red text-on-accent' : 'bg-ink text-bg hover:scale-105'}`}
            >
              {listening && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-red/40" />}
              <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor" stroke="none" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </button>
          )}
        </div>
        <p className="text-center text-sm text-ink-2" aria-live="polite">
          {listening ? 'Listening… speak now.' : supported ? 'Tap the microphone and say the sentence.' : 'Your browser can’t check pronunciation. Listen, then say it aloud yourself.'}
        </p>
        {problem && <p className="rounded-xl bg-surface px-4 py-3 text-center text-sm text-ink" role="alert">{problem}</p>}
      </div>
      {!locked && (
        <button type="button" className="btn btn-ghost mt-4 min-h-12 w-full" onClick={selfCheck}>
          Skip — I said it aloud
        </button>
      )}
    </div>
  )
}
