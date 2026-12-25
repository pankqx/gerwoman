import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { PageHeader } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { onVoicesChanged, speak, ttsSupport } from '@/lib/speech'
import { load, recordActivity } from '@/lib/store'
import { shuffled } from '@/lib/match'
import { Appear, ArtTile, BackLink, EmptyState, Feedback, ResultScreen, Tabs, TabPanel } from './kit'
import {
  CASES,
  CASE_COLS,
  PERSONS,
  caseInfo,
  caseQuiz,
  checkDigits,
  checkWords,
  definite,
  indefinite,
  makeDrill,
  sounds,
  twoWayPrepositions,
  verbs,
  type CaseName,
  type Drill,
  type DrillKind,
} from './data'

const TOOLS = [
  { slug: 'numbers', title: 'Number trainer', blurb: 'Prices, phone numbers, times and big numbers, heard and read the German way.', tag: 'Listening' },
  { slug: 'cases', title: 'Cases cheat sheet', blurb: 'der, den, dem, des: every article by case, with a quick quiz.', tag: 'Grammar' },
  { slug: 'sounds', title: 'Sound guide', blurb: 'ä, ö, ü, ch, z, w and more, with tips written for Indian learners.', tag: 'Pronunciation' },
  { slug: 'verbs', title: 'Verb tables', blurb: '26 everyday verbs in the present tense, with Partizip II and helper verb.', tag: 'Grammar' },
] as const

export function ToolsPage() {
  return (
    <Routes>
      <Route index element={<ToolsIndex />} />
      <Route path="numbers" element={<NumberTrainer />} />
      <Route path="cases" element={<CasesTool />} />
      <Route path="sounds" element={<SoundsTool />} />
      <Route path="verbs" element={<VerbsTool />} />
      <Route
        path="*"
        element={
          <div>
            <BackLink to="/app/tools">All tools</BackLink>
            <EmptyState title="That tool doesn't exist">
              <p>Pick one of the tools from the list.</p>
            </EmptyState>
          </div>
        }
      />
    </Routes>
  )
}

function ToolsIndex() {
  return (
    <div>
      <PageHeader eyebrow="Toolkit" title="Tools for the tricky parts">
        <p>Quick references and drills for the things every learner trips over. Use them any time, offline.</p>
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((t, i) => (
          <li key={t.slug}>
            <Appear delay={i * 0.05}>
              <Link to={t.slug} className="card card-hover group flex h-full overflow-hidden">
                <ArtTile slug={t.slug} className="w-24 shrink-0 sm:w-28" />
                <div className="flex flex-col gap-2 p-5">
                  <span className="chip self-start">{t.tag}</span>
                  <h2 className="display text-xl font-semibold group-hover:underline">{t.title}</h2>
                  <p className="text-sm text-ink-2">{t.blurb}</p>
                </div>
              </Link>
            </Appear>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------- Numbers ---------------- */

const KINDS: { key: DrillKind; label: string }[] = [
  { key: 'number', label: 'Numbers' },
  { key: 'price', label: 'Prices' },
  { key: 'phone', label: 'Phone numbers' },
  { key: 'time', label: 'Times' },
]

function NumberTrainer() {
  const [kind, setKind] = useState<DrillKind>('number')
  const [mode, setMode] = useState<'listen' | 'read'>('listen')
  const [drill, setDrill] = useState<Drill>(() => makeDrill('number'))
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [streak, setStreak] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [tts, setTts] = useState(() => ttsSupport())
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => onVoicesChanged(() => setTts(ttsSupport())), [])
  const canListen = tts === 'ready'
  const effectiveMode = canListen ? mode : 'read'

  const next = (k: DrillKind = kind) => {
    setDrill(makeDrill(k))
    setAnswer('')
    setResult(null)
    setRevealed(false)
    inputRef.current?.focus()
  }

  const play = () => speak(drill.words, load().settings.rate)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (result !== null) return next()
    const ok = effectiveMode === 'listen' ? checkDigits(drill, answer) : checkWords(drill, answer)
    setResult(ok)
    if (ok) {
      setStreak((s) => s + 1)
      setCorrect((c) => c + 1)
      recordActivity(2)
    } else setStreak(0)
  }

  const placeholder = effectiveMode === 'listen' ? { number: 'e.g. 1234', price: 'e.g. 12,50', phone: 'e.g. 0151 2345678', time: 'e.g. 14:30' }[kind] : 'Type it in German words'

  return (
    <div>
      <BackLink to="/app/tools">All tools</BackLink>
      <PageHeader eyebrow="Number trainer" title="Hear it. Write it.">
        <p>German says 25 as “fünfundzwanzig”, five-and-twenty. Train your ear for prices at the till, phone numbers on a call and times on a train board.</p>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="What to practise">
        {KINDS.map((k) => (
          <button
            key={k.key}
            type="button"
            aria-pressed={kind === k.key}
            onClick={() => {
              setKind(k.key)
              next(k.key)
            }}
            className={`btn ${kind === k.key ? 'btn-primary' : 'btn-ghost'}`}
          >
            {k.label}
          </button>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Mode">
        <button type="button" aria-pressed={effectiveMode === 'listen'} disabled={!canListen} onClick={() => { setMode('listen'); next() }} className={`btn ${effectiveMode === 'listen' ? 'btn-primary' : 'btn-ghost'}`}>
          Listen → type digits
        </button>
        <button type="button" aria-pressed={effectiveMode === 'read'} onClick={() => { setMode('read'); next() }} className={`btn ${effectiveMode === 'read' ? 'btn-primary' : 'btn-ghost'}`}>
          Read → type German
        </button>
        {!canListen && <p className="text-sm text-muted">No German voice on this device, so listening mode is off. Add a German text-to-speech voice in your system settings to use it.</p>}
      </div>

      <section className="card p-6 md:p-8" aria-labelledby="drill-title">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="drill-title" className="eyebrow">
            {effectiveMode === 'listen' ? 'What number did you hear?' : 'How do you say this in German?'}
          </h2>
          <p className="chip" aria-live="polite">
            Streak {streak} · {correct} right
          </p>
        </div>

        <div className="flex min-h-28 flex-col items-center justify-center gap-4 text-center">
          {effectiveMode === 'listen' ? (
            <>
              <button type="button" onClick={play} className="flex h-20 w-20 items-center justify-center rounded-full bg-yellow text-[#16140f] transition hover:scale-105" aria-label="Play the number again">
                <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" fill="currentColor">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" />
                  <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              <p className="text-sm text-muted">Press to listen, as many times as you like.</p>
            </>
          ) : (
            <p className="display text-5xl font-semibold tabular-nums md:text-6xl">{drill.digits}</p>
          )}
        </div>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="num-answer" className="sr-only">
            Your answer
          </label>
          <input
            id="num-answer"
            ref={inputRef}
            className="input flex-1"
            inputMode={effectiveMode === 'listen' ? 'decimal' : 'text'}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            lang={effectiveMode === 'read' ? 'de' : undefined}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={placeholder}
            readOnly={result !== null}
          />
          <button type="submit" className="btn btn-primary" disabled={result === null && !answer.trim()}>
            {result === null ? 'Check' : 'Next'}
          </button>
        </form>

        <Feedback ok={result}>
          <Answer drill={drill} />
        </Feedback>

        {result === null && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setRevealed((r) => !r)} aria-expanded={revealed}>
              {revealed ? 'Hide answer' : 'Show answer'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => { setStreak(0); next() }}>
              Skip
            </button>
          </div>
        )}
        {revealed && result === null && (
          <div className="mt-4 rounded-2xl bg-surface-2 p-4">
            <Answer drill={drill} />
          </div>
        )}
        <p className="mt-6 text-sm text-muted">{drill.hint}</p>
      </section>
    </div>
  )
}

function Answer({ drill }: { drill: Drill }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="display text-xl font-semibold tabular-nums">{drill.digits}</span>
      <span lang="de" className="text-ink">
        {drill.words}
      </span>
      <Speak text={drill.words} size="sm" />
    </div>
  )
}

/* ---------------- Cases ---------------- */

function CasesTool() {
  const [tab, setTab] = useState<'table' | 'quiz'>('table')
  const [kind, setKind] = useState<'definite' | 'indefinite'>('definite')
  const [open, setOpen] = useState<CaseName>('Akkusativ')
  const data = kind === 'definite' ? definite : indefinite
  return (
    <div>
      <BackLink to="/app/tools">All tools</BackLink>
      <PageHeader eyebrow="Cases cheat sheet" title="der, den, dem, des">
        <p>German marks a noun's role with its article. Learn the table once, then let the quiz make it automatic.</p>
      </PageHeader>
      <Tabs
        idBase="cases"
        label="Cases"
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'table', label: 'Cheat sheet' },
          { key: 'quiz', label: 'Quick quiz' },
        ]}
      />
      {tab === 'table' ? (
        <TabPanel idBase="cases" k="table">
          <div className="mb-4 flex gap-2" role="group" aria-label="Article type">
            <button type="button" aria-pressed={kind === 'definite'} className={`btn ${kind === 'definite' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setKind('definite')}>
              the (der, die, das)
            </button>
            <button type="button" aria-pressed={kind === 'indefinite'} className={`btn ${kind === 'indefinite' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setKind('indefinite')}>
              a (ein, eine)
            </button>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <caption className="sr-only">{kind === 'definite' ? 'Definite' : 'Indefinite'} articles by case and gender</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="p-4 text-sm font-semibold text-muted">
                    Case
                  </th>
                  {CASE_COLS.map((c, i) => (
                    <th key={c} scope="col" className={`p-4 text-sm font-semibold ${['gender-der', 'gender-die', 'gender-das', ''][i]}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CASES.map((c) => (
                  <tr key={c} className={`border-b border-line last:border-0 ${open === c ? 'bg-surface-2' : ''}`}>
                    <th scope="row" className="p-0">
                      <button type="button" onClick={() => setOpen(c)} aria-pressed={open === c} className="flex min-h-12 w-full items-center px-4 text-left font-semibold hover:underline">
                        {c}
                      </button>
                    </th>
                    {data[c].map((a, i) => (
                      <td key={i} lang="de" className={`p-4 text-lg font-semibold ${c === 'Akkusativ' && i === 0 ? 'text-[color-mix(in_oklab,var(--red)_72%,var(--ink))]' : ''}`}>
                        {a}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted">
            Notice: in Akkusativ only the masculine changes (der → den). Dativ plural adds -n to the noun (den Kolleg<strong>en</strong>, den Kinder<strong>n</strong>). Genitiv masculine and neuter add -s or -es (des Vertrag<strong>s</strong>).
          </p>
          <Appear key={open} className="card mt-6 p-6">
            <p className="eyebrow">{open}</p>
            <h2 className="display mt-1 text-2xl font-semibold">{caseInfo[open].question}</h2>
            <p className="mt-2 text-ink-2">{caseInfo[open].job}</p>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-surface-2 p-4">
              <Speak text={caseInfo[open].example.de} />
              <div>
                <p lang="de" className="font-semibold">
                  {caseInfo[open].example.de}
                </p>
                <p className="text-sm text-muted">{caseInfo[open].example.en}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-ink-2">
              <strong className="text-ink">Used after:</strong> {caseInfo[open].triggers}
            </p>
          </Appear>
          <div className="card mt-4 p-6">
            <h2 className="display text-lg font-semibold">Two-way prepositions</h2>
            <p className="mt-2 text-ink-2">{twoWayPrepositions}</p>
          </div>
        </TabPanel>
      ) : (
        <TabPanel idBase="cases" k="quiz">
          <CaseQuiz />
        </TabPanel>
      )}
    </div>
  )
}

function CaseQuiz() {
  const [round, setRound] = useState(0)
  const items = useMemo(() => shuffled(caseQuiz, `cases-${round}`).slice(0, 8), [round])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const item = items[i]
  const options = useMemo(() => (item ? shuffled(item.options, `${item.sentence}-${round}`) : []), [item, round])

  if (!item)
    return (
      <ResultScreen score={score / items.length} title={`${score} of ${items.length} right`} detail="Cases come with practice. Look at the table again, then try a new round.">
        <button type="button" className="btn btn-primary" onClick={() => { setRound((r) => r + 1); setI(0); setScore(0); setPicked(null) }}>
          New round
        </button>
      </ResultScreen>
    )

  const correct = item.options[0]!
  const choose = (o: string) => {
    if (picked) return
    setPicked(o)
    if (o === correct) {
      setScore((s) => s + 1)
      recordActivity(2)
    }
  }
  const parts = item.sentence.split('___')
  return (
    <section className="card p-6 md:p-8" aria-labelledby="cq-title">
      <p className="eyebrow" id="cq-title">
        Question {i + 1} of {items.length}
      </p>
      <p lang="de" className="display mt-4 text-2xl font-semibold leading-snug md:text-3xl">
        {parts[0]}
        <span className={`mx-1 inline-block min-w-16 border-b-2 text-center ${picked ? (picked === correct ? 'border-green text-[color-mix(in_oklab,var(--green)_72%,var(--ink))]' : 'border-red text-[color-mix(in_oklab,var(--red)_72%,var(--ink))]') : 'border-ink'}`}>{picked ? correct : '\u00a0'}</span>
        {parts[1]}
      </p>
      <p className="mt-2 text-sm text-muted">{item.en}</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {options.map((o) => {
          const state = picked ? (o === correct ? 'border-green bg-green/10' : o === picked ? 'border-red bg-red/10' : 'opacity-60') : 'hover:bg-surface-2'
          return (
            <button key={o} type="button" lang="de" onClick={() => choose(o)} disabled={!!picked && o !== correct && o !== picked} aria-disabled={!!picked} className={`min-h-14 rounded-2xl border border-line text-lg font-semibold transition ${state}`}>
              {o}
            </button>
          )
        })}
      </div>
      <Feedback ok={picked ? picked === correct : null}>
        <p>{item.explain}</p>
      </Feedback>
      {picked && (
        <button type="button" className="btn btn-primary mt-4" onClick={() => { setI((n) => n + 1); setPicked(null) }} autoFocus>
          {i + 1 < items.length ? 'Next' : 'See result'}
        </button>
      )}
    </section>
  )
}

/* ---------------- Sounds ---------------- */

function SoundsTool() {
  return (
    <div>
      <BackLink to="/app/tools">All tools</BackLink>
      <PageHeader eyebrow="Sound guide" title="Sound German, not spelled German">
        <p>German spelling is very regular. Learn these sounds and you can read almost any word aloud. Tips are written for speakers of Indian languages.</p>
      </PageHeader>
      <ul className="grid gap-4 md:grid-cols-2">
        {sounds.map((s, i) => (
          <li key={s.id}>
            <Appear delay={Math.min(i, 8) * 0.03} className="card flex h-full flex-col gap-4 p-5">
              <div className="flex items-start gap-4">
                <span lang="de" className="display flex h-16 min-w-16 shrink-0 items-center justify-center rounded-2xl bg-ink px-3 text-2xl font-semibold text-bg">
                  {s.label}
                </span>
                <p className="text-ink-2">{s.sound}</p>
              </div>
              <ul className="flex flex-wrap gap-2" aria-label={`Examples for ${s.label}`}>
                {s.examples.map((ex) => (
                  <li key={ex.de} className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3">
                    <Speak text={ex.de} size="sm" label={`Listen: ${ex.de}`} />
                    <span lang="de" className="font-semibold">
                      {ex.de}
                    </span>
                    <span className="text-sm text-muted">{ex.en}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-auto rounded-2xl bg-surface-2 p-3 text-sm text-ink-2">
                <strong className="text-ink">Tip: </strong>
                {s.tip}
              </p>
            </Appear>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------- Verbs ---------------- */

function VerbsTool() {
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return verbs
    return verbs.filter((v) => v.inf.includes(n) || v.en.toLowerCase().includes(n) || v.partizip.includes(n) || v.present.some((f) => f.toLowerCase().includes(n)))
  }, [q])
  return (
    <div>
      <BackLink to="/app/tools">All tools</BackLink>
      <PageHeader eyebrow="Verb tables" title="The verbs you'll use every day">
        <p>Present tense for six persons, plus the Partizip II and helper verb you need for the perfect tense (Ich habe gearbeitet. Ich bin gefahren.).</p>
      </PageHeader>
      <div className="mb-6">
        <label htmlFor="verb-search" className="mb-2 block text-sm font-semibold">
          Search verbs
        </label>
        <input id="verb-search" type="search" className="input" placeholder="Try “spricht”, “to take” or “gegangen”" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" spellCheck={false} />
        <p className="mt-2 text-sm text-muted" aria-live="polite">
          {list.length} {list.length === 1 ? 'verb' : 'verbs'}
        </p>
      </div>
      {list.length === 0 ? (
        <EmptyState title="No verb matches">
          <p>Search by the infinitive (sprechen), a form (spricht) or the English meaning.</p>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {list.map((v) => (
            <li key={v.inf} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 lang="de" className="display text-2xl font-semibold">
                    {v.inf}
                  </h2>
                  <p className="text-sm text-muted">{v.en}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip">{v.kind}</span>
                  <Speak text={PERSONS.map((p, i) => `${p === 'er/sie/es' ? 'er' : p === 'sie/Sie' ? 'sie' : p} ${v.present[i]}`).join(', ')} label={`Listen to all forms of ${v.inf}`} />
                </div>
              </div>
              <table className="mt-4 w-full text-left">
                <caption className="sr-only">Present tense of {v.inf}</caption>
                <tbody>
                  {PERSONS.map((p, i) => (
                    <tr key={p} className="border-b border-line last:border-0">
                      <th scope="row" className="w-1/2 py-2 pr-3 text-sm font-normal text-muted">
                        {p}
                      </th>
                      <td lang="de" className="py-2 font-semibold">
                        {v.present[i]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm">
                <span className="text-muted">Perfect: </span>
                <span lang="de" className="font-semibold">
                  {v.aux === 'sein' ? 'ich bin' : 'ich habe'} … {v.partizip}
                </span>
                <span className="chip ml-2">{v.aux}</span>
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
                <Speak text={v.example.de} size="sm" />
                <div>
                  <p lang="de" className="font-semibold">
                    {v.example.de}
                  </p>
                  <p className="text-sm text-muted">{v.example.en}</p>
                </div>
              </div>
              {v.note && <p className="mt-3 text-sm text-ink-2">{v.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
