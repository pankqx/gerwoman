import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { examInfo, examSets } from '@/content/exams'
import type { ExamSet, ExamTask } from '@/content/types'
import { PageHeader } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { listenOnce, onVoicesChanged, recognitionSupported, speak, ttsSupport } from '@/lib/speech'
import { levelIndex, load, recordActivity, update, useStore } from '@/lib/store'
import { shuffled } from '@/lib/match'
import { Appear, ArtTile, BackLink, EmptyState, Feedback, NotFound, ResultScreen, ScoreBadge } from '@/modules/tools/kit'

const PARTS: ExamTask['part'][] = ['Lesen', 'Hören', 'Schreiben', 'Sprechen']
const PART_EN: Record<ExamTask['part'], string> = { Lesen: 'Reading', Hören: 'Listening', Schreiben: 'Writing', Sprechen: 'Speaking' }
const DISCLAIMER = 'Practice in the style of the exams. Not official papers. Kommpass is not affiliated with Goethe-Institut, telc or ÖSD.'

export function ExamsPage() {
  return (
    <Routes>
      <Route index element={<ExamIndex />} />
      <Route path=":slug" element={<ExamRoute />} />
    </Routes>
  )
}

function Disclaimer() {
  return (
    <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface-2 p-4 text-sm text-ink-2" role="note">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
      </svg>
      <span>{DISCLAIMER}</span>
    </p>
  )
}

/* ---------------- Index ---------------- */

function ExamIndex() {
  const best = useStore((s) => s.exams)
  const sets = useMemo(() => [...examSets].sort((a, b) => levelIndex(a.level) - levelIndex(b.level)), [])
  return (
    <div>
      <PageHeader eyebrow="Exams" title="Certificates that open doors">
        <p>Visas, recognition of your qualification and many employers ask for a German certificate. Know the exams, then practise in their style.</p>
      </PageHeader>
      <Disclaimer />

      <section aria-labelledby="ex-info" className="mt-10">
        <h2 id="ex-info" className="display mb-4 text-3xl font-semibold">
          The three big exams
        </h2>
        {examInfo.length === 0 ? (
          <EmptyState title="Exam guide coming soon" />
        ) : (
          <ul className="grid gap-4 md:grid-cols-3">
            {examInfo.map((e) => (
              <li key={e.name} className="card flex flex-col gap-3 p-5">
                <h3 className="display text-xl font-semibold">{e.name}</h3>
                <dl className="flex flex-col gap-2 text-sm">
                  <div>
                    <dt className="font-semibold text-ink">Levels</dt>
                    <dd className="text-ink-2">{e.levels}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">Parts</dt>
                    <dd className="text-ink-2">{e.parts}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">Used for</dt>
                    <dd className="text-ink-2">{e.use}</dd>
                  </div>
                </dl>
                <a href={e.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-auto self-start">
                  Official site
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="ex-sets" className="mt-12">
        <h2 id="ex-sets" className="display mb-4 text-3xl font-semibold">
          Practice sets
        </h2>
        {sets.length === 0 ? (
          <EmptyState title="Practice sets coming soon" />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sets.map((s, i) => {
              const counts = PARTS.map((p) => [p, s.tasks.filter((t) => t.part === p).length] as const).filter(([, n]) => n > 0)
              return (
                <li key={s.slug}>
                  <Appear delay={Math.min(i, 8) * 0.04} className="h-full">
                    <Link to={s.slug} className="card card-hover group flex h-full flex-col overflow-hidden">
                      <div className="relative h-24">
                        <ArtTile slug={s.slug} className="h-full" />
                        <span className="display absolute bottom-2 left-3 rounded-lg bg-ink px-2 py-0.5 text-lg font-semibold text-bg">{s.level}</span>
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-5">
                        <h3 className="display text-xl font-semibold group-hover:underline">{s.title}</h3>
                        <p className="text-sm text-muted">{s.tasks.length} tasks · {counts.map(([p, n]) => `${n} ${PART_EN[p].toLowerCase()}`).join(', ')}</p>
                        <div className="mt-auto pt-2">
                          <ScoreBadge score={best[s.slug]} />
                        </div>
                      </div>
                    </Link>
                  </Appear>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

/* ---------------- Runner ---------------- */

function ExamRoute() {
  const { slug } = useParams()
  const set = examSets.find((s) => s.slug === slug)
  if (!set) return <NotFound what="practice set" back="/app/exams" backLabel="All exams" />
  return <ExamRunner key={set.slug} set={set} />
}

function ExamRunner({ set }: { set: ExamSet }) {
  const tasks = useMemo(() => PARTS.flatMap((p) => set.tasks.filter((t) => t.part === p)), [set])
  const scored = tasks.filter((t) => t.options.length > 0)
  const [i, setI] = useState(-1)
  const [answers, setAnswers] = useState<Record<number, boolean>>({})
  const [done, setDone] = useState(false)
  const task = i >= 0 ? tasks[i] : undefined

  const finish = () => {
    const right = Object.values(answers).filter(Boolean).length
    const score = scored.length ? right / scored.length : 1
    update((s) => ({ ...s, exams: { ...s.exams, [set.slug]: Math.max(s.exams[set.slug] ?? 0, score) } }))
    recordActivity(Math.round(10 + score * 30))
    setDone(true)
  }

  const header = (
    <>
      <BackLink to="/app/exams">All exams</BackLink>
      <header className="mb-6">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{set.level}</span>
          <span className="chip">{tasks.length} tasks</span>
        </div>
        <h1 className="display mt-3 text-3xl font-semibold md:text-4xl">{set.title}</h1>
        {set.note && <p className="mt-2 max-w-2xl text-ink-2">{set.note}</p>}
      </header>
    </>
  )

  if (done) {
    const right = Object.values(answers).filter(Boolean).length
    const score = scored.length ? right / scored.length : 1
    return (
      <div className="mx-auto max-w-3xl">
        {header}
        <ResultScreen score={score} title={scored.length ? `${right} of ${scored.length} answers right` : 'Set complete'} detail="Only reading and listening tasks are scored. Compare your writing and speaking with the model answers.">
          <ul className="grid gap-2 sm:grid-cols-2">
            {PARTS.map((p) => {
              const idx = tasks.map((t, n) => [t, n] as const).filter(([t]) => t.part === p && t.options.length > 0)
              if (!idx.length) return null
              const r = idx.filter(([, n]) => answers[n]).length
              return (
                <li key={p} className="flex items-center justify-between rounded-2xl bg-surface-2 px-4 py-3">
                  <span>
                    <span lang="de" className="font-semibold">
                      {p}
                    </span>{' '}
                    <span className="text-sm text-muted">{PART_EN[p]}</span>
                  </span>
                  <span className="font-semibold">
                    {r}/{idx.length}
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => { setAnswers({}); setI(0); setDone(false) }}>
              Try again
            </button>
            <Link to="/app/exams" className="btn btn-ghost">
              Other sets
            </Link>
          </div>
          <div className="mt-6">
            <Disclaimer />
          </div>
        </ResultScreen>
      </div>
    )
  }

  if (!task)
    return (
      <div className="mx-auto max-w-3xl">
        {header}
        <section className="card p-6">
          <h2 className="display text-2xl font-semibold">How this works</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {PARTS.filter((p) => tasks.some((t) => t.part === p)).map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span lang="de" className="chip">
                  {p}
                </span>
                <span className="text-ink-2">
                  {tasks.filter((t) => t.part === p).length} × {PART_EN[p].toLowerCase()}
                  {p === 'Hören' ? ': the app reads the script aloud; the transcript appears after you answer.' : p === 'Schreiben' ? ': write your text, then compare with a model.' : p === 'Sprechen' ? ': answer out loud, then compare with a model.' : ': read the text and pick the right answer.'}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Disclaimer />
          </div>
          <button type="button" className="btn btn-primary mt-6" onClick={() => setI(0)} disabled={tasks.length === 0}>
            Start
          </button>
        </section>
      </div>
    )

  const isLast = i === tasks.length - 1
  return (
    <div className="mx-auto max-w-3xl">
      {header}
      <nav aria-label="Exam parts" className="mb-4 flex gap-1">
        {PARTS.filter((p) => tasks.some((t) => t.part === p)).map((p) => (
          <span key={p} lang="de" aria-current={task.part === p ? 'step' : undefined} className={`flex-1 rounded-full px-3 py-2 text-center text-xs font-semibold ${task.part === p ? 'bg-ink text-bg' : 'bg-surface-2 text-muted'}`}>
            {p}
          </span>
        ))}
      </nav>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={tasks.length} aria-valuenow={i + 1}>
        <div className="h-full bg-red transition-[width] duration-500" style={{ width: `${((i + 1) / tasks.length) * 100}%` }} />
      </div>
      <p className="mb-3 text-sm text-muted">
        Task {i + 1} of {tasks.length} · <span lang="de">{task.part}</span> ({PART_EN[task.part]})
      </p>
      <TaskView
        key={i}
        task={task}
        seed={`${set.slug}-${i}`}
        onAnswer={(ok) => setAnswers((a) => (i in a ? a : { ...a, [i]: ok }))}
        answered={i in answers}
      />
      <div className="mt-6 flex justify-between gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => setI((n) => n - 1)} disabled={i === 0}>
          ← Back
        </button>
        <button type="button" className="btn btn-primary" onClick={() => (isLast ? finish() : setI((n) => n + 1))} disabled={task.options.length > 0 && !(i in answers)}>
          {isLast ? 'Finish' : 'Next →'}
        </button>
      </div>
    </div>
  )
}

function TaskView({ task, seed, onAnswer, answered }: { task: ExamTask; seed: string; onAnswer: (ok: boolean) => void; answered: boolean }) {
  if (task.part === 'Schreiben') return <WritingTask task={task} />
  if (task.part === 'Sprechen') return <SpeakingTask task={task} />
  return <OptionsTask task={task} seed={seed} onAnswer={onAnswer} answered={answered} />
}

function OptionsTask({ task, seed, onAnswer, answered }: { task: ExamTask; seed: string; onAnswer: (ok: boolean) => void; answered: boolean }) {
  const options = useMemo(() => shuffled(task.options, seed), [task, seed])
  const [picked, setPicked] = useState<string | null>(null)
  const [showText, setShowText] = useState(false)
  const [tts, setTts] = useState(() => ttsSupport())
  useEffect(() => onVoicesChanged(() => setTts(ttsSupport())), [])
  const correct = task.options[0]
  const listening = task.part === 'Hören'
  const transcriptVisible = !listening || picked !== null || showText

  const choose = (o: string) => {
    if (picked) return
    setPicked(o)
    onAnswer(o === correct)
  }

  return (
    <section className="card p-6" aria-labelledby="task-q">
      {listening && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-surface-2 p-4">
          <button type="button" className="btn btn-primary" onClick={() => speak(task.text, load().settings.rate)} disabled={tts !== 'ready'}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            Play audio
          </button>
          <p className="text-sm text-ink-2">{tts === 'ready' ? 'Listen as often as you need. In the real exam you usually hear it once or twice.' : 'No German voice on this device, so the audio cannot play.'}</p>
          {tts !== 'ready' && !transcriptVisible && (
            <button type="button" className="btn btn-ghost" onClick={() => setShowText(true)}>
              Read the transcript instead
            </button>
          )}
        </div>
      )}
      {transcriptVisible && task.text && (
        <div className="mb-5">
          {listening && <p className="eyebrow mb-2">Transcript</p>}
          <div lang="de" className="whitespace-pre-wrap rounded-2xl border border-line p-4 leading-relaxed">
            {task.text}
          </div>
        </div>
      )}
      <h2 id="task-q" lang="de" className="display text-xl font-semibold">
        {task.question}
      </h2>
      <div className="mt-4 grid gap-2" role="group" aria-labelledby="task-q">
        {options.map((o) => {
          const state = picked ? (o === correct ? 'border-green bg-green/10' : o === picked ? 'border-red bg-red/10' : 'opacity-50') : 'hover:bg-surface-2'
          return (
            <button key={o} type="button" lang="de" onClick={() => choose(o)} aria-disabled={!!picked} className={`min-h-12 rounded-2xl border border-line px-4 py-3 text-left transition ${state}`}>
              {o}
            </button>
          )
        })}
      </div>
      {answered && !picked && <p className="mt-3 text-sm text-muted">You already answered this one. Your first answer counts for the score.</p>}
      <Feedback ok={picked ? picked === correct : null}>
        <p>{task.explain}</p>
      </Feedback>
    </section>
  )
}

const SELF_CHECK = [
  'I answered every point the task asks for.',
  'I used a fitting greeting and closing (e.g. Sehr geehrte Damen und Herren … Mit freundlichen Grüßen).',
  'The verb is in position 2 in my main clauses.',
  'Nouns start with a capital letter and have the right article.',
  'I used Sie consistently in a formal text (or du in an informal one).',
]

function WritingTask({ task }: { task: ExamTask }) {
  const [text, setText] = useState('')
  const [show, setShow] = useState(false)
  const [checks, setChecks] = useState<boolean[]>(() => SELF_CHECK.map(() => false))
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  return (
    <section className="card p-6" aria-labelledby="w-q">
      {task.text && (
        <div lang="de" className="mb-5 whitespace-pre-wrap rounded-2xl border border-line p-4 leading-relaxed">
          {task.text}
        </div>
      )}
      <h2 id="w-q" lang="de" className="display text-xl font-semibold">
        {task.question}
      </h2>
      <label htmlFor="w-text" className="mt-4 block text-sm font-semibold">
        Your text
      </label>
      <textarea id="w-text" lang="de" className="input mt-1 min-h-48 resize-y leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} aria-describedby="w-count" />
      <p id="w-count" className="mt-1 text-sm text-muted" aria-live="polite">
        {words} {words === 1 ? 'word' : 'words'}
      </p>
      {!show ? (
        <button type="button" className="btn btn-primary mt-4" onClick={() => { setShow(true); if (words > 0) recordActivity(5) }}>
          {words > 0 ? 'Compare with model' : 'Show model answer'}
        </button>
      ) : (
        <Appear className="mt-5 flex flex-col gap-4">
          {task.model && (
            <div className="rounded-2xl bg-surface-2 p-4">
              <p className="eyebrow mb-2">Model answer</p>
              <p lang="de" className="whitespace-pre-wrap leading-relaxed">
                {task.model}
              </p>
            </div>
          )}
          <fieldset>
            <legend className="mb-2 font-semibold">Check your own text</legend>
            <ul className="flex flex-col gap-1">
              {SELF_CHECK.map((c, n) => (
                <li key={c}>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                    <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--green)]" checked={checks[n]} onChange={(e) => setChecks((xs) => xs.map((x, k) => (k === n ? e.target.checked : x)))} />
                    <span className="text-ink-2">{c}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          {task.explain && <p className="text-sm text-ink-2">{task.explain}</p>}
        </Appear>
      )}
    </section>
  )
}

function SpeakingTask({ task }: { task: ExamTask }) {
  const [show, setShow] = useState(false)
  const [state, setState] = useState<'idle' | 'listening' | 'done'>('idle')
  const [heard, setHeard] = useState('')
  const [msg, setMsg] = useState('')
  const canListen = recognitionSupported()

  const attempt = async () => {
    setState('listening')
    setHeard('')
    setMsg('Listening… answer now.')
    const r = await listenOnce()
    setState('done')
    if (r.ok) {
      setHeard(r.transcript)
      setMsg('Here is what the browser understood. If it looks right, your pronunciation was clear.')
      recordActivity(3)
    } else setMsg(r.reason === 'denied' ? 'Microphone access was blocked. Allow it for this site in your browser settings.' : r.reason === 'no-speech' ? "We didn't hear anything. Try again a bit louder." : 'Speech recognition did not work this time. Please try again.')
  }

  return (
    <section className="card p-6" aria-labelledby="s-q">
      {task.text && (
        <div lang="de" className="mb-5 whitespace-pre-wrap rounded-2xl border border-line p-4 leading-relaxed">
          {task.text}
        </div>
      )}
      <div className="flex items-start gap-3">
        <Speak text={task.question} />
        <h2 id="s-q" lang="de" className="display text-xl font-semibold">
          {task.question}
        </h2>
      </div>
      <p className="mt-3 text-sm text-ink-2">Answer out loud in 3–5 sentences, as you would to an examiner.</p>
      <div className="mt-4">
        {canListen ? (
          <button type="button" className={`btn ${state === 'listening' ? 'btn-red' : 'btn-ghost'}`} onClick={attempt} disabled={state === 'listening'}>
            {state === 'listening' ? 'Listening…' : state === 'done' ? 'Record again' : 'Record my answer (optional)'}
          </button>
        ) : (
          <p className="text-sm text-muted">Speech recognition isn't available in this browser. Speak your answer aloud anyway, then compare with the model.</p>
        )}
        <div aria-live="polite" className="mt-2 text-sm">
          {msg && <p className="text-ink-2">{msg}</p>}
          {heard && (
            <p lang="de" className="mt-2 rounded-2xl bg-surface-2 p-3 text-ink">
              “{heard}”
            </p>
          )}
        </div>
      </div>
      {!show ? (
        <button type="button" className="btn btn-primary mt-4" onClick={() => setShow(true)}>
          Show model answer
        </button>
      ) : (
        task.model && (
          <Appear className="mt-5 rounded-2xl bg-surface-2 p-4">
            <p className="eyebrow mb-2">Model answer</p>
            <div className="flex items-start gap-3">
              <Speak text={task.model} />
              <p lang="de" className="whitespace-pre-wrap leading-relaxed">
                {task.model}
              </p>
            </div>
            {task.explain && <p className="mt-3 text-sm text-ink-2">{task.explain}</p>}
          </Appear>
        )
      )}
    </section>
  )
}
