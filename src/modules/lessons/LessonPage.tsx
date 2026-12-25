import { useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { Lesson } from '@/content/types'
import { lessonAfter, lessonBySlug, lessonNumber, levelInfo } from '@/content/course'
import { Bauhaus, hashSeed } from '@/components/Art'
import { ExercisePlayer } from '@/components/ExercisePlayer'
import { Rich } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { newCard } from '@/lib/srs'
import { recordActivity, update, useStore } from '@/lib/store'

type StepId = 'intro' | 'phrases' | 'grammar' | 'culture' | 'practice' | 'result'

const stepLabel: Record<StepId, string> = { intro: 'Intro', phrases: 'Phrases', grammar: 'Grammar', culture: 'Culture', practice: 'Practice', result: 'Done' }

export function xpFor(score: number): number {
  return 10 + Math.round(score * 40)
}

export function LessonPage() {
  const { slug = '' } = useParams()
  const lesson = lessonBySlug(slug)
  if (!lesson) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <p className="eyebrow">Lesson not found</p>
        <h1 className="display mt-3 text-3xl font-semibold">This lesson doesn’t exist.</h1>
        <Link to="/app/course" className="btn btn-primary mt-8">
          Open the course
        </Link>
      </div>
    )
  }
  return <LessonFlow key={lesson.slug} lesson={lesson} />
}

function LessonFlow({ lesson }: { lesson: Lesson }) {
  const steps = useMemo<StepId[]>(
    () => ['intro', 'phrases', ...(lesson.grammar.length ? (['grammar'] as const) : []), ...(lesson.culture ? (['culture'] as const) : []), 'practice', 'result'],
    [lesson],
  )
  const [step, setStep] = useState<StepId>('intro')
  const [result, setResult] = useState<{ score: number; xp: number; added: number; best: number; prevBest: number | undefined } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const hindi = useStore((s) => s.profile?.hindi ?? false)
  const best = useStore((s) => s.lessons[lesson.slug])
  const level = levelInfo(lesson.level)
  const seed = hashSeed(lesson.slug)
  const at = steps.indexOf(step)

  const go = (s: StepId) => {
    setStep(s)
    window.scrollTo({ top: 0 })
  }
  const next = () => {
    const n = steps[at + 1]
    if (n) go(n)
  }

  const finish = (score: number) => {
    const xp = xpFor(score)
    let prevBest: number | undefined
    let have = new Set<string>()
    update((s) => {
      prevBest = s.lessons[lesson.slug]
      have = new Set(s.cards.map((c) => c.id))
      return { ...s, lessons: { ...s.lessons, [lesson.slug]: Math.max(prevBest ?? 0, score) } }
    })
    const cards = lesson.phrases.map((p, i) => newCard(`p:${lesson.slug}:${i}`, 'phrase', p.de, p.en))
    const added = cards.filter((c) => !have.has(c.id)).length
    recordActivity(xp, cards)
    setResult({ score, xp, added, best: Math.max(prevBest ?? 0, score), prevBest })
    go('result')
  }

  const after = lessonAfter(lesson.slug)

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link to="/app/course" className="inline-flex min-h-11 items-center gap-2 rounded-full pr-3 text-sm font-semibold text-ink-2 hover:text-ink">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          Course
        </Link>
        <ol className="flex items-center gap-1.5" aria-label="Lesson steps">
          {steps
            .filter((s) => s !== 'result')
            .map((s, i) => (
              <li key={s} className="flex items-center" aria-current={s === step ? 'step' : undefined}>
                <span className="sr-only">
                  {stepLabel[s]}
                  {i < at ? ' (done)' : ''}
                </span>
                <span aria-hidden="true" className={`block h-2 rounded-full transition-all ${s === step ? 'w-7 bg-ink' : i < at ? 'w-2 bg-ink/60' : 'w-2 bg-surface-2'}`} />
              </li>
            ))}
        </ol>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step === 'practice' ? `practice-${attempt}` : step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
          {step === 'intro' && (
            <section>
              <div className="relative overflow-hidden rounded-[1.75rem]">
                <div className="aspect-[16/9] w-full md:aspect-[21/9]">
                  <Bauhaus seed={seed} className="h-full w-full" />
                </div>
                <span className="display absolute left-4 top-4 rounded-full px-3 py-1 text-sm font-bold" style={{ background: level.color, color: level.onColor }}>
                  {lesson.level} · {level.name}
                </span>
              </div>
              <p className="eyebrow mt-8">
                Lesson {lessonNumber(lesson.slug)} · {lesson.unit}
              </p>
              <h1 className="display mt-2 text-4xl font-semibold leading-tight md:text-5xl">{lesson.title}</h1>
              <p className="mt-4 text-xl text-ink">{lesson.goal}</p>
              <p className="mt-3 leading-relaxed text-ink-2">{lesson.why}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                <li className="chip">{lesson.phrases.length} phrases</li>
                {lesson.grammar.length > 0 && <li className="chip">{lesson.grammar.length} grammar {lesson.grammar.length === 1 ? 'card' : 'cards'}</li>}
                <li className="chip">{lesson.exercises.length} exercises</li>
                <li className="chip">about {Math.max(5, Math.round(lesson.phrases.length * 0.6 + lesson.exercises.length * 0.7))} min</li>
                {best !== undefined && <li className="chip border-green text-green">Best {Math.round(best * 100)}%</li>}
              </ul>
              <BottomBar>
                <button type="button" className="btn btn-red min-h-14 w-full px-8 text-base sm:w-auto" onClick={next}>
                  Start lesson
                </button>
              </BottomBar>
            </section>
          )}

          {step === 'phrases' && (
            <section>
              <p className="eyebrow">Phrases</p>
              <h2 className="display mt-2 text-3xl font-semibold">Hear them, say them.</h2>
              <p className="mt-2 text-ink-2">Tap the speaker and repeat each phrase out loud. They go into your review after the lesson.</p>
              <ul className="mt-6 grid gap-3">
                {lesson.phrases.map((p, i) => (
                  <motion.li
                    key={p.de}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i, 10) * 0.04 }}
                    className="card flex items-start gap-4 p-4 md:p-5"
                  >
                    <Speak text={p.de} />
                    <div className="min-w-0 flex-1">
                      <p lang="de" className="break-words text-lg font-semibold leading-snug">
                        {p.de}
                      </p>
                      <p className="mt-1 break-words text-ink-2">{p.en}</p>
                      {hindi && p.hi && (
                        <p lang="hi" className="mt-1 break-words text-sm text-muted">
                          {p.hi}
                        </p>
                      )}
                      {p.note && <p className="mt-2 inline-block rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-2">{p.note}</p>}
                    </div>
                  </motion.li>
                ))}
              </ul>
              <BottomBar>
                <button type="button" className="btn btn-primary min-h-14 w-full px-8 text-base sm:w-auto" onClick={next}>
                  Practice these
                </button>
              </BottomBar>
            </section>
          )}

          {step === 'grammar' && (
            <section>
              <p className="eyebrow">Grammar</p>
              <h2 className="display mt-2 text-3xl font-semibold">How it works</h2>
              <div className="mt-6 grid gap-5">
                {lesson.grammar.map((g, gi) => (
                  <article key={g.title} className="card overflow-hidden">
                    <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                      <span aria-hidden="true" className={`block h-4 w-4 ${['rounded-full bg-blue', 'bg-red', 'rounded-full bg-yellow'][gi % 3]}`} />
                      <h3 className="display text-xl font-semibold">{g.title}</h3>
                    </div>
                    <div className="prose-k px-5 py-4">
                      {g.body.map((para, i) => (
                        <p key={i}>
                          <Rich text={para} />
                        </p>
                      ))}
                    </div>
                    {g.table && g.table.length > 1 && (
                      <div className="mx-5 mb-4 overflow-x-auto rounded-xl bg-surface-2/50 p-1">
                        <table className="k-table" lang="de">
                          <thead>
                            <tr>
                              {g.table[0]!.map((h, i) => (
                                <th key={i} scope="col">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {g.table.slice(1).map((row, r) => (
                              <tr key={r}>
                                {row.map((cell, c) => (
                                  <td key={c}>
                                    <Rich text={cell} />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {g.examples && g.examples.length > 0 && (
                      <ul className="grid gap-2 px-5 pb-5">
                        {g.examples.map((ex) => (
                          <li key={ex.de} className="flex items-start gap-3 rounded-xl bg-surface-2/60 p-3">
                            <Speak text={ex.de} size="sm" />
                            <div className="min-w-0">
                              <p lang="de" className="break-words font-semibold">
                                {ex.de}
                              </p>
                              <p className="break-words text-sm text-ink-2">{ex.en}</p>
                              {hindi && ex.hi && (
                                <p lang="hi" className="break-words text-sm text-muted">
                                  {ex.hi}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    {hindi && g.hi && (
                      <p lang="hi" className="border-t border-line px-5 py-3 text-sm text-ink-2">
                        <span className="eyebrow mr-2">हिंदी</span>
                        {g.hi}
                      </p>
                    )}
                  </article>
                ))}
              </div>
              <BottomBar>
                <button type="button" className="btn btn-primary min-h-14 w-full px-8 text-base sm:w-auto" onClick={next}>
                  {lesson.culture ? 'Continue' : 'Start practice'}
                </button>
              </BottomBar>
            </section>
          )}

          {step === 'culture' && lesson.culture && (
            <section>
              <div className="card relative overflow-hidden p-7 md:p-10">
                <div aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-yellow" />
                <div aria-hidden="true" className="absolute -right-2 top-16 h-16 w-16 bg-blue" />
                <p className="eyebrow relative">Good to know</p>
                <h2 className="display relative mt-2 max-w-md text-3xl font-semibold">Life and work in {lesson.tags.includes('swiss') ? 'Switzerland' : 'Germany'}</h2>
                <p className="relative mt-5 max-w-xl text-lg leading-relaxed text-ink">
                  <Rich text={lesson.culture} />
                </p>
              </div>
              <BottomBar>
                <button type="button" className="btn btn-primary min-h-14 w-full px-8 text-base sm:w-auto" onClick={next}>
                  Start practice
                </button>
              </BottomBar>
            </section>
          )}

          {step === 'practice' && <ExercisePlayer exercises={lesson.exercises} seed={lesson.slug} label={`${lesson.title}: practice`} onFinish={(score) => finish(score)} />}

          {step === 'result' && result && (
            <Result
              lesson={lesson}
              result={result}
              nextSlug={after?.slug}
              nextTitle={after?.title}
              onRetry={() => {
                setAttempt((a) => a + 1)
                go('practice')
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function BottomBar({ children }: { children: ReactNode }) {
  return <div className="mt-10 flex justify-end">{children}</div>
}

function Result({
  lesson,
  result,
  nextSlug,
  nextTitle,
  onRetry,
}: {
  lesson: Lesson
  result: { score: number; xp: number; added: number; best: number; prevBest: number | undefined }
  nextSlug?: string
  nextTitle?: string
  onRetry: () => void
}) {
  const reduce = useReducedMotion()
  const pct = Math.round(result.score * 100)
  const r = 52
  const c = 2 * Math.PI * r
  const verdict = pct >= 90 ? 'Ausgezeichnet!' : pct >= 70 ? 'Sehr gut!' : pct >= 50 ? 'Gut gemacht.' : 'Weiter so.'
  const improved = result.prevBest !== undefined && result.score > result.prevBest
  return (
    <section className="text-center">
      <div className="relative mx-auto h-56 w-56">
        {/* orbiting shapes */}
        {[
          { cls: 'rounded-full bg-red', x: -96, y: -40 },
          { cls: 'bg-yellow', x: 92, y: -56 },
          { cls: 'rounded-full bg-blue', x: 84, y: 70 },
          { cls: 'bg-green', x: -84, y: 76 },
        ].map((s, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className={`absolute left-1/2 top-1/2 block h-5 w-5 ${s.cls}`}
            initial={reduce ? false : { x: 0, y: 0, scale: 0, rotate: 0 }}
            animate={{ x: s.x, y: s.y, scale: 1, rotate: 90 }}
            transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 160, damping: 14 }}
            style={{ marginLeft: -10, marginTop: -10 }}
          />
        ))}
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
          <motion.circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - result.score) }}
            transition={{ duration: reduce ? 0 : 1.1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="display text-5xl font-semibold tabular-nums">{pct}%</span>
          <span className="text-sm text-muted">score</span>
        </div>
      </div>
      <h1 className="display mt-6 text-4xl font-semibold">{verdict}</h1>
      <p className="mt-2 text-ink-2">
        You finished <strong className="font-semibold text-ink">{lesson.title}</strong>.
      </p>
      <ul className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2">
        <li className="chip border-yellow">+{result.xp} XP</li>
        <li className="chip">
          {result.added > 0 ? `${result.added} ${result.added === 1 ? 'phrase' : 'phrases'} added to Review` : 'Phrases already in Review'}
        </li>
        <li className="chip">Best {Math.round(result.best * 100)}%{improved ? ' · new best' : ''}</li>
      </ul>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        {nextSlug ? (
          <Link to={`/app/lesson/${nextSlug}`} className="btn btn-red min-h-14 px-7 text-base">
            Next lesson{nextTitle ? `: ${nextTitle}` : ''}
          </Link>
        ) : (
          <Link to="/app/course" className="btn btn-red min-h-14 px-7 text-base">
            You finished the course
          </Link>
        )}
        <button type="button" className="btn btn-ghost min-h-14 px-6" onClick={onRetry}>
          Practise again
        </button>
        <Link to="/app" className="btn btn-ghost min-h-14 px-6">
          Back to Today
        </Link>
      </div>
    </section>
  )
}
