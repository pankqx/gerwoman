import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { Level } from '@/content/types'
import { Bauhaus, Logo } from '@/components/Art'
import { ExercisePlayer } from '@/components/ExercisePlayer'
import { load, today as todayIso, update, type Profile, type Track } from '@/lib/store'
import { levelInfo, levels } from '@/content/course'
import { trackOptions } from './tracks'
import { durationLabel, estimatePlan, levelScores, placeLevel, placementQuestions, placementExercises } from './placement'


const goalText: Record<Level, string> = {
  A1: 'The basics for arriving. Some visas, such as joining a spouse, often ask for A1.',
  A2: 'Everyday life on your own: the flat, the doctor, the shops, small talk.',
  B1: 'Many jobs ask for B1–B2. B1 is also often asked for permanent residence and citizenship.',
  B2: 'Work confidently in German. Nursing recognition often needs B2, as do many employers and universities.',
}

const MINUTES = [10, 20, 30, 45] as const

interface Draft {
  name: string
  track: Track | null
  country: 'DE' | 'CH' | null
  goal: Level | null
  minutes: number | null
  moveDate: string
  hindi: boolean | null
}

type StepId = 'name' | 'track' | 'country' | 'goal' | 'minutes' | 'move' | 'hindi' | 'place' | 'quiz' | 'plan'
const STEPS: StepId[] = ['name', 'track', 'country', 'goal', 'minutes', 'move', 'hindi', 'place', 'quiz', 'plan']

function Choice<T extends string | number | boolean>({
  name,
  value,
  current,
  onChange,
  title,
  body,
  aside,
}: {
  name: string
  value: T
  current: T | null
  onChange: (v: T) => void
  title: ReactNode
  body?: ReactNode
  aside?: ReactNode
}) {
  const checked = current === value
  return (
    <label
      className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border-2 px-4 py-3.5 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue ${
        checked ? 'border-ink bg-surface' : 'border-line bg-surface/60 hover:border-ink/40'
      }`}
    >
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={() => onChange(value)} />
      <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${checked ? 'border-ink' : 'border-line'}`}>
        {checked && <span className="h-3 w-3 rounded-full bg-red" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {body && <span className="mt-0.5 block text-sm text-ink-2">{body}</span>}
      </span>
      {aside}
    </label>
  )
}

function Step({ eyebrow, title, children, lead }: { eyebrow: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-2 text-3xl font-semibold leading-tight md:text-4xl">{title}</h1>
      {lead && <p className="mt-3 text-ink-2">{lead}</p>}
      <div className="mt-7">{children}</div>
    </div>
  )
}

function weeksUntil(date: string): number | null {
  if (!date) return null
  const d = new Date(`${date}T00:00:00`)
  if (Number.isNaN(d.getTime())) return null
  return Math.ceil((d.getTime() - Date.now()) / (7 * 86_400_000))
}

export function Onboarding() {
  const navigate = useNavigate()
  const existing = load().profile
  const [step, setStep] = useState<StepId>('name')
  const [dir, setDir] = useState(1)
  const [draft, setDraft] = useState<Draft>(() => ({
    name: existing?.name ?? '',
    track: existing?.track ?? null,
    country: existing?.country ?? null,
    goal: existing?.goal ?? null,
    minutes: existing?.minutes ?? null,
    moveDate: existing?.moveDate ?? '',
    hindi: existing?.hindi ?? null,
  }))
  const [placed, setPlaced] = useState<{ level: Level; results: boolean[] | null } | null>(null)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const index = STEPS.indexOf(step)
  const visibleTotal = 9 // the quiz is optional, so the count shows 9 steps
  const shownIndex = step === 'plan' ? 9 : step === 'quiz' ? 8 : index + 1
  const placementSet = useMemo(() => placementExercises(), [])

  const canContinue: Record<StepId, boolean> = {
    name: true,
    track: draft.track !== null,
    country: draft.country !== null,
    goal: draft.goal !== null,
    minutes: draft.minutes !== null,
    move: true,
    hindi: draft.hindi !== null,
    place: false,
    quiz: false,
    plan: true,
  }

  const go = (to: StepId) => {
    setDir(STEPS.indexOf(to) >= index ? 1 : -1)
    setStep(to)
    window.scrollTo({ top: 0 })
  }
  const nextStep = () => {
    const n = STEPS[index + 1]
    if (n) go(n)
  }
  const back = () => {
    if (step === 'plan') return go('place')
    const p = STEPS[index - 1]
    if (p) go(p)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (canContinue[step]) nextStep()
  }

  const start: Level = placed?.level ?? 'A1'
  const goal: Level = (() => {
    const g = draft.goal ?? 'B1'
    return levels.findIndex((l) => l.id === g) < levels.findIndex((l) => l.id === start) ? start : g
  })()
  const plan = useMemo(() => estimatePlan(start, goal, draft.minutes ?? 20), [start, goal, draft.minutes])
  const moveWeeks = weeksUntil(draft.moveDate)

  const finish = () => {
    const profile: Profile = {
      name: draft.name.trim().slice(0, 60),
      track: draft.track ?? 'other',
      country: draft.country ?? 'DE',
      goal,
      start,
      minutes: draft.minutes ?? 20,
      hindi: draft.hindi ?? false,
      ...(draft.moveDate ? { moveDate: draft.moveDate } : {}),
    }
    update((s) => ({ ...s, profile }))
    navigate('/app')
  }

  const today = todayIso()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-20 w-full max-w-3xl items-center justify-between gap-4 px-5">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Kommpass home">
          <Logo size={32} />
          <span className="display hidden text-lg font-semibold sm:inline">Kommpass</span>
        </Link>
        {step !== 'quiz' && (
          <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={visibleTotal} aria-valuenow={shownIndex}>
              <motion.div className="h-full rounded-full bg-red" initial={false} animate={{ width: `${(shownIndex / visibleTotal) * 100}%` }} />
            </div>
            <span className="text-sm font-semibold tabular-nums text-muted">
              {shownIndex}/{visibleTotal}
            </span>
          </div>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-4">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: 30 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 * dir }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {step === 'quiz' ? (
              <div>
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="eyebrow">Placement check</p>
                    <p className="mt-1 text-sm text-ink-2">Guess only if you’re fairly sure. “I don’t know” is a good answer here.</p>
                  </div>
                  <button type="button" className="btn btn-ghost shrink-0" onClick={() => go('place')}>
                    Stop
                  </button>
                </div>
                <ExercisePlayer
                  exercises={placementSet}
                  seed="placement"
                  allowSkip
                  label="Placement check"
                  onFinish={(_, results) => {
                    setPlaced({ level: placeLevel(results), results })
                    go('plan')
                  }}
                />
              </div>
            ) : (
              <form onSubmit={submit}>
                {step === 'name' && (
                  <Step eyebrow="Willkommen" title="What should we call you?" lead="Optional. It only appears in your greeting, on this device.">
                    <label htmlFor="ob-name" className="mb-2 block text-sm font-semibold text-ink-2">
                      Your name
                    </label>
                    <input id="ob-name" className="input min-h-14 text-lg" value={draft.name} maxLength={60} autoComplete="given-name" onChange={(e) => set('name', e.target.value)} placeholder="e.g. Priya" />
                  </Step>
                )}
                {step === 'track' && (
                  <Step eyebrow="Your work" title="What will you do in Germany?" lead="We pick role-plays, words and interview questions for your field.">
                    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Your field">
                      {trackOptions.map((t) => (
                        <Choice key={t.id} name="track" value={t.id} current={draft.track} onChange={(v) => set('track', v)} title={t.label} body={t.body} />
                      ))}
                    </div>
                  </Step>
                )}
                {step === 'country' && (
                  <Step eyebrow="Destination" title="Where are you going?" lead="The hub shows the right rules, and lessons point out Swiss German differences.">
                    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Destination">
                      <Choice name="country" value="DE" current={draft.country} onChange={(v) => set('country', v)} title="Germany" body="Deutschland" aside={<Flag colors={['#16140f', '#c9281d', '#e7a600']} />} />
                      <Choice name="country" value="CH" current={draft.country} onChange={(v) => set('country', v)} title="Switzerland" body="Die Schweiz (German-speaking part)" aside={<SwissFlag />} />
                    </div>
                  </Step>
                )}
                {step === 'goal' && (
                  <Step
                    eyebrow="Your goal"
                    title="Which level do you need?"
                    lead={
                      <>
                        Not sure? Check what your employer, visa or recognition body asks for. The{' '}
                        <Link to="/app/hub" className="font-semibold text-blue underline-offset-4 hover:underline">
                          Germany hub
                        </Link>{' '}
                        links to the official sources.
                      </>
                    }
                  >
                    <div className="grid gap-3" role="radiogroup" aria-label="Goal level">
                      {levels.map((l) => (
                        <Choice
                          key={l.id}
                          name="goal"
                          value={l.id}
                          current={draft.goal}
                          onChange={(v) => set('goal', v)}
                          title={
                            <span className="flex items-center gap-2">
                              <span className="display rounded-md px-2 py-0.5 text-sm font-bold" style={{ background: l.color, color: l.onColor }}>
                                {l.id}
                              </span>
                              {l.name}
                            </span>
                          }
                          body={goalText[l.id]}
                        />
                      ))}
                    </div>
                  </Step>
                )}
                {step === 'minutes' && (
                  <Step eyebrow="Your time" title="How many minutes a day?" lead="Be realistic. A small daily habit beats a big weekend plan.">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Minutes per day">
                      {MINUTES.map((m) => (
                        <label
                          key={m}
                          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 py-6 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue ${
                            draft.minutes === m ? 'border-ink bg-surface' : 'border-line hover:border-ink/40'
                          }`}
                        >
                          <input type="radio" name="minutes" className="sr-only" checked={draft.minutes === m} onChange={() => set('minutes', m)} />
                          <span className="display text-4xl font-semibold">{m}</span>
                          <span className="text-sm text-muted">min / day</span>
                          <span className="mt-1 text-xs text-ink-2">{m === 10 ? 'Light' : m === 20 ? 'Steady' : m === 30 ? 'Serious' : 'Intensive'}</span>
                        </label>
                      ))}
                    </div>
                  </Step>
                )}
                {step === 'move' && (
                  <Step eyebrow="Your move" title="When do you plan to move?" lead="Optional. We show a countdown and check whether your pace fits.">
                    <label htmlFor="ob-move" className="mb-2 block text-sm font-semibold text-ink-2">
                      Move date
                    </label>
                    <input id="ob-move" type="date" min={today} className="input min-h-14 text-lg" value={draft.moveDate} onChange={(e) => set('moveDate', e.target.value)} />
                    {draft.moveDate && (
                      <button type="button" className="mt-3 text-sm font-semibold text-blue underline-offset-4 hover:underline" onClick={() => set('moveDate', '')}>
                        Clear date
                      </button>
                    )}
                  </Step>
                )}
                {step === 'hindi' && (
                  <Step eyebrow="Hindi hints" title="Show short Hindi hints?" lead="Next to some phrases and grammar ideas. You can change this anytime in Settings.">
                    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Hindi hints">
                      <Choice name="hindi" value={true} current={draft.hindi} onChange={(v) => set('hindi', v)} title="Yes, show Hindi hints" body={<span lang="hi">जैसे: धन्यवाद = Danke</span>} />
                      <Choice name="hindi" value={false} current={draft.hindi} onChange={(v) => set('hindi', v)} title="No, English only" body="Keep it simple" />
                    </div>
                  </Step>
                )}
                {step === 'place' && (
                  <Step eyebrow="Where to start" title="Do you know some German already?" lead="A 12-question check (about 4 minutes) finds your starting level. It covers A1 to B2.">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button type="button" className="card card-hover flex flex-col items-start gap-3 p-5 text-left" onClick={() => go('quiz')}>
                        <span className="block h-10 w-10 overflow-hidden rounded-xl" aria-hidden="true">
                          <Bauhaus seed={4} className="h-full w-full" />
                        </span>
                        <span className="display text-xl font-semibold">Take the placement check</span>
                        <span className="text-sm text-ink-2">12 questions, 3 per level. Stop whenever it gets hard.</span>
                      </button>
                      <button
                        type="button"
                        className="card card-hover flex flex-col items-start gap-3 p-5 text-left"
                        onClick={() => {
                          setPlaced({ level: 'A1', results: null })
                          go('plan')
                        }}
                      >
                        <span className="block h-10 w-10 overflow-hidden rounded-xl" aria-hidden="true">
                          <Bauhaus seed={0} className="h-full w-full" />
                        </span>
                        <span className="display text-xl font-semibold">I’m a total beginner</span>
                        <span className="text-sm text-ink-2">Start at A1 with your first „Guten Tag“.</span>
                      </button>
                    </div>
                  </Step>
                )}
                {step === 'plan' && (
                  <PlanView
                    name={draft.name}
                    start={start}
                    goal={goal}
                    requestedGoal={draft.goal}
                    minutes={draft.minutes ?? 20}
                    results={placed?.results ?? null}
                    plan={plan}
                    moveWeeks={moveWeeks}
                  />
                )}

                <div className="mt-10 flex items-center justify-between gap-3">
                  {index > 0 ? (
                    <button type="button" className="btn btn-ghost min-h-12" onClick={back}>
                      Back
                    </button>
                  ) : (
                    <Link to="/" className="btn btn-ghost min-h-12">
                      Cancel
                    </Link>
                  )}
                  {step === 'plan' ? (
                    <button type="button" className="btn btn-red min-h-12 px-6" onClick={finish}>
                      Open my dashboard
                    </button>
                  ) : step !== 'place' ? (
                    <button type="submit" className="btn btn-primary min-h-12 px-6" disabled={!canContinue[step]}>
                      {step === 'name' && !draft.name.trim() ? 'Skip' : step === 'move' && !draft.moveDate ? 'Skip' : 'Continue'}
                    </button>
                  ) : null}
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

function Flag({ colors }: { colors: string[] }) {
  return (
    <span aria-hidden="true" className="flex h-8 w-11 shrink-0 flex-col overflow-hidden rounded-md border border-line">
      {colors.map((c) => (
        <span key={c} className="flex-1" style={{ background: c }} />
      ))}
    </span>
  )
}

function SwissFlag() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8 shrink-0 rounded-md">
      <rect width="32" height="32" fill="#c9281d" />
      <rect x="13" y="6" width="6" height="20" fill="#f8f5ee" />
      <rect x="6" y="13" width="20" height="6" fill="#f8f5ee" />
    </svg>
  )
}

function PlanView({
  name,
  start,
  goal,
  requestedGoal,
  minutes,
  results,
  plan,
  moveWeeks,
}: {
  name: string
  start: Level
  goal: Level
  requestedGoal: Level | null
  minutes: number
  results: boolean[] | null
  plan: ReturnType<typeof estimatePlan>
  moveWeeks: number | null
}) {
  const scores = results ? levelScores(results) : null
  const info = levelInfo(start)
  const lesson = Math.round(minutes * 0.6)
  const reviews = Math.round(minutes * 0.25)
  const extra = Math.max(0, minutes - lesson - reviews)
  const tight = moveWeeks !== null && moveWeeks > 0 && moveWeeks < plan.weeks[0]
  return (
    <div>
      <p className="eyebrow">Your plan</p>
      <h1 className="display mt-2 text-3xl font-semibold leading-tight md:text-4xl">{name.trim() ? `${name.trim()}, here’s your route.` : 'Here’s your route.'}</h1>

      <div className="mt-7 grid gap-4 md:grid-cols-[1fr_1.2fr]">
        <div className="card overflow-hidden">
          <div className="h-28" aria-hidden="true">
            <Bauhaus seed={levels.findIndex((l) => l.id === start)} className="h-full w-full" />
          </div>
          <div className="p-5">
            <p className="eyebrow">You start at</p>
            <p className="display mt-1 text-4xl font-semibold">
              {start} <span className="text-2xl text-ink-2">· {info.name}</span>
            </p>
            <p className="mt-2 text-sm text-ink-2">{results ? 'Placed by the check.' : 'Starting from the beginning.'}</p>
            {scores && (
              <ul className="mt-4 grid grid-cols-4 gap-2 text-center text-sm" aria-label="Placement results by level">
                {levels.map((l) => (
                  <li key={l.id} className="rounded-xl bg-surface-2 px-1 py-2">
                    <span className="block font-semibold">{l.id}</span>
                    <span className="tabular-nums text-ink-2">
                      {scores[l.id].correct}/{scores[l.id].total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="card p-5">
          <p className="eyebrow">Goal</p>
          <p className="display mt-1 text-2xl font-semibold">
            {goal} · {levelInfo(goal).name}
          </p>
          {requestedGoal && requestedGoal !== goal && <p className="mt-1 text-sm text-ink-2">You’re already beyond {requestedGoal}, so your goal is now {goal}.</p>}
          <p className="eyebrow mt-5">Rough estimate at {minutes} min a day</p>
          <p className="display mt-1 text-3xl font-semibold">{durationLabel(plan.weeks)}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            About {plan.hours[0]}–{plan.hours[1]} hours of study for {plan.levels.join(' → ')}. This is an estimate from common guidance: people who also take a class, speak German daily or already know another European language often go faster.
          </p>
          {moveWeeks !== null && moveWeeks > 0 && (
            <p className={`mt-4 rounded-xl px-4 py-3 text-sm ${tight ? 'bg-[color-mix(in_oklab,var(--red)_12%,var(--surface))] text-ink' : 'bg-surface-2 text-ink-2'}`}>
              Your move is in about {moveWeeks} {moveWeeks === 1 ? 'week' : 'weeks'}.{' '}
              {tight ? 'At this pace you’ll still be learning when you arrive. That’s normal; more minutes a day or a course would bring the goal closer.' : 'Your pace fits your timeline.'}
            </p>
          )}
        </div>
      </div>

      <div className="card mt-4 p-5">
        <p className="eyebrow">A day with Kommpass</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          <li className="flex items-center gap-3">
            <span aria-hidden="true" className="h-4 w-4 rounded-full bg-yellow" />
            <span>
              <strong className="font-semibold">{lesson} min</strong> lesson
            </span>
          </li>
          <li className="flex items-center gap-3">
            <span aria-hidden="true" className="h-4 w-4 bg-red" />
            <span>
              <strong className="font-semibold">{reviews} min</strong> review
            </span>
          </li>
          <li className="flex items-center gap-3">
            <span aria-hidden="true" className="h-0 w-0 border-x-[9px] border-b-[15px] border-x-transparent border-b-blue" />
            <span>
              <strong className="font-semibold">{extra} min</strong> work German or the hub
            </span>
          </li>
        </ul>
      </div>
      <p className="mt-4 text-sm text-muted">Placement: {placementQuestions.length} questions. Everything is saved only on this device.</p>
    </div>
  )
}
