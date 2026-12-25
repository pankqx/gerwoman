import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { interviewQuestions, rolePlays, templates } from '@/content/work'
import type { Phrase, RolePlay, RolePlayNode, WritingTemplate } from '@/content/types'
import { PageHeader, Rich } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { Bauhaus, hashSeed } from '@/components/Art'
import { newCard } from '@/lib/srs'
import { speak } from '@/lib/speech'
import { levelIndex, load, recordActivity, update, useStore } from '@/lib/store'
import { shuffled } from '@/lib/match'
import { Appear, ArtTile, BackLink, EmptyState, NotFound, ResultScreen, SayIt, ScoreBadge, copyText, trackLabel } from '@/modules/tools/kit'

const GENERIC_TRACKS = new Set(['general', 'all', 'any', 'other', 'daily'])

export function WorkPage() {
  return (
    <Routes>
      <Route index element={<Studio />} />
      <Route path="roleplay/:slug" element={<RolePlayRoute />} />
      <Route path="write/:slug" element={<WriteRoute />} />
      <Route path="interview" element={<Interview />} />
      <Route path="*" element={<NotFound what="page" back="/app/work" backLabel="Work studio" />} />
    </Routes>
  )
}

/* ---------------- Index ---------------- */

function Studio() {
  const profile = useStore((s) => s.profile)
  const best = useStore((s) => s.roleplays)
  const plays = useMemo(() => {
    const rank = (r: RolePlay) => (profile && r.track === profile.track ? 0 : GENERIC_TRACKS.has(r.track) ? 1 : 2)
    return [...rolePlays].sort((a, b) => rank(a) - rank(b) || levelIndex(a.level) - levelIndex(b.level))
  }, [profile])
  return (
    <div>
      <PageHeader eyebrow="Work studio" title="Rehearse the conversations that matter">
        <p>Practise real workplace moments before they happen: the interview, the first day, the phone call, the email to HR.</p>
      </PageHeader>

      <nav aria-label="On this page" className="mb-8 flex flex-wrap gap-2">
        <a href="#roleplays" className="btn btn-ghost">Role-plays</a>
        <a href="#writing" className="btn btn-ghost">Writing templates</a>
        <a href="#interview" className="btn btn-ghost">Interview trainer</a>
      </nav>

      <section id="roleplays" aria-labelledby="rp-h" className="scroll-mt-24">
        <SectionTitle id="rp-h" eyebrow="Speak" title="Role-plays" count={plays.length} />
        {plays.length === 0 ? (
          <EmptyState title="Role-plays are coming soon" />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plays.map((r, i) => (
              <li key={r.slug}>
                <Appear delay={Math.min(i, 8) * 0.04} className="h-full">
                  <Link to={`roleplay/${r.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                    <ArtTile slug={r.slug} className="h-24" />
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <div className="flex flex-wrap gap-2">
                        <span className="chip">{r.level}</span>
                        <span className="chip">{trackLabel(r.track)}</span>
                        <ScoreBadge score={best[r.slug]} />
                      </div>
                      <h3 className="display text-xl font-semibold group-hover:underline">{r.title}</h3>
                      <p className="text-sm text-ink-2">{r.setting}</p>
                      <p className="mt-auto pt-2 text-sm text-muted">With {r.partner}</p>
                    </div>
                  </Link>
                </Appear>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="writing" aria-labelledby="wr-h" className="mt-14 scroll-mt-24">
        <SectionTitle id="wr-h" eyebrow="Write" title="Writing templates" count={templates.length} />
        {templates.length === 0 ? (
          <EmptyState title="Templates are coming soon" />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((t) => (
              <li key={t.slug}>
                <Link to={`write/${t.slug}`} className="card card-hover group flex h-full flex-col gap-2 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue text-on-accent" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3 7l9 6 9-6" />
                      </svg>
                    </span>
                    <span className="chip">{t.level}</span>
                  </div>
                  <h3 className="display text-lg font-semibold group-hover:underline">{t.title}</h3>
                  <p className="text-sm text-ink-2">{t.situation}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="interview" aria-labelledby="iv-h" className="mt-14 scroll-mt-24">
        <SectionTitle id="iv-h" eyebrow="Get hired" title="Interview trainer" count={interviewQuestions.length} />
        <Link to="interview" className="card card-hover group flex flex-col overflow-hidden sm:flex-row">
          <div className="h-32 sm:h-auto sm:w-56" aria-hidden="true">
            <Bauhaus seed={3} className="h-full w-full" />
          </div>
          <div className="flex flex-1 flex-col gap-2 p-6">
            <h3 className="display text-2xl font-semibold group-hover:underline">Answer like you've done it before</h3>
            <p className="text-ink-2">
              {interviewQuestions.length} questions German interviewers really ask, each with a model answer to adapt, a tip, and speaking practice.
            </p>
            <span className="btn btn-primary mt-2 self-start">Start practising</span>
          </div>
        </Link>
      </section>
    </div>
  )
}

function SectionTitle({ id, eyebrow, title, count }: { id: string; eyebrow: string; title: string; count: number }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="display mt-1 text-3xl font-semibold">
          {title}
        </h2>
      </div>
      <span className="text-sm text-muted">{count}</span>
    </div>
  )
}

/* ---------------- Role-play ---------------- */

function RolePlayRoute() {
  const { slug } = useParams()
  const rp = rolePlays.find((r) => r.slug === slug)
  if (!rp) return <NotFound what="role-play" back="/app/work" backLabel="Work studio" />
  return <RolePlayPlayer key={rp.slug} rp={rp} />
}

type Bubble = { who: 'them'; line: Phrase; id: string } | { who: 'me'; de: string; en: string; feedback: string; id: string }

function RolePlayPlayer({ rp }: { rp: RolePlay }) {
  const nodes = useMemo(() => new Map(rp.nodes.map((n) => [n.id, n])), [rp])
  const [nodeId, setNodeId] = useState(rp.start)
  const [bubbles, setBubbles] = useState<Bubble[]>(() => {
    const first = rp.nodes.find((n) => n.id === rp.start)
    return first ? [{ who: 'them', line: first.line, id: `${first.id}-0` }] : []
  })
  const [tried, setTried] = useState<Set<number>>(() => new Set())
  const [wrong, setWrong] = useState<{ feedback: string } | null>(null)
  const [missed, setMissed] = useState(false)
  const [turns, setTurns] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [done, setDone] = useState(false)
  const [showEn, setShowEn] = useState(false)
  const [auto, setAuto] = useState(false)
  const reduce = useReducedMotion()
  const endRef = useRef<HTMLDivElement>(null)
  const node: RolePlayNode | undefined = nodes.get(nodeId)
  const replies = useMemo(() => (node ? shuffled(node.replies.map((r, i) => ({ ...r, i })), `${rp.slug}-${node.id}`) : []), [node, rp.slug])

  useEffect(() => {
    if (auto && node && !done) void speak(node.line.de, load().settings.rate)
  }, [auto, node, done])
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' })
  }, [bubbles.length, wrong, reduce])

  const pick = (r: (typeof replies)[number]) => {
    if (!node) return
    if (!r.good) {
      setTried((t) => new Set(t).add(r.i))
      setWrong({ feedback: r.feedback })
      setMissed(true)
      return
    }
    const nextTurns = turns + 1
    const nextFirst = firstTry + (missed ? 0 : 1)
    setTurns(nextTurns)
    setFirstTry(nextFirst)
    setWrong(null)
    setTried(new Set())
    setMissed(false)
    const add: Bubble[] = [{ who: 'me', de: r.de, en: r.en, feedback: r.feedback, id: `${node.id}-me-${nextTurns}` }]
    const nxt = r.next === 'end' ? undefined : nodes.get(r.next)
    if (!nxt || nextTurns > 60) {
      setBubbles((b) => [...b, ...add])
      finish(nextFirst / Math.max(1, nextTurns))
      return
    }
    add.push({ who: 'them', line: nxt.line, id: `${nxt.id}-${nextTurns}` })
    setBubbles((b) => [...b, ...add])
    setNodeId(nxt.id)
  }

  const finish = (score: number) => {
    setDone(true)
    update((s) => ({ ...s, roleplays: { ...s.roleplays, [rp.slug]: Math.max(s.roleplays[rp.slug] ?? 0, score) } }))
    recordActivity(Math.round(10 + score * 20))
  }

  const restart = () => {
    const first = nodes.get(rp.start)
    setNodeId(rp.start)
    setBubbles(first ? [{ who: 'them', line: first.line, id: `${first.id}-r${Date.now()}` }] : [])
    setTried(new Set())
    setWrong(null)
    setMissed(false)
    setTurns(0)
    setFirstTry(0)
    setDone(false)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink to="/app/work">Work studio</BackLink>
      <header className="mb-6">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{rp.level}</span>
          <span className="chip">{trackLabel(rp.track)}</span>
        </div>
        <h1 className="display mt-3 text-3xl font-semibold md:text-4xl">{rp.title}</h1>
        <p className="mt-2 text-ink-2">
          {rp.setting} · with <strong className="text-ink">{rp.partner}</strong>
        </p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className={`btn ${showEn ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={showEn} onClick={() => setShowEn((v) => !v)}>
          English
        </button>
        <button type="button" className={`btn ${auto ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={auto} onClick={() => setAuto((v) => !v)}>
          Auto-play voice
        </button>
      </div>

      <section className="card p-4 md:p-6" aria-label="Conversation">
        <ol className="flex flex-col gap-3" aria-live="polite" aria-relevant="additions">
          <AnimatePresence initial={false}>
            {bubbles.map((b) => (
              <motion.li
                key={b.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex ${b.who === 'me' ? 'justify-end' : 'justify-start'}`}
              >
                {b.who === 'them' ? (
                  <div className="flex max-w-[85%] items-start gap-2">
                    <div className="mt-1 h-8 w-8 shrink-0 overflow-hidden rounded-full" aria-hidden="true">
                      <Bauhaus seed={hashSeed(rp.partner)} className="h-full w-full" />
                    </div>
                    <div className="rounded-2xl rounded-tl-sm bg-surface-2 px-4 py-3">
                      <p className="sr-only">{rp.partner}:</p>
                      <p lang="de" className="font-medium">
                        {b.line.de}
                      </p>
                      {showEn && <p className="mt-1 text-sm text-muted">{b.line.en}</p>}
                      <div className="mt-2">
                        <Speak text={b.line.de} size="sm" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-ink px-4 py-3 text-bg">
                    <p className="sr-only">You:</p>
                    <p lang="de" className="font-medium">
                      {b.de}
                    </p>
                    {showEn && <p className="mt-1 text-sm opacity-75">{b.en}</p>}
                    {b.feedback && <p className="mt-2 border-t border-bg/20 pt-2 text-sm opacity-90">✓ {b.feedback}</p>}
                  </div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>

        {!done && node && (
          <div className="mt-6 border-t border-line pt-5">
            <p className="eyebrow mb-3">Your reply</p>
            <div className="flex flex-col gap-2">
              {replies.map((r) => {
                const isTried = tried.has(r.i)
                return (
                  <button
                    key={r.i}
                    type="button"
                    onClick={() => pick(r)}
                    disabled={isTried}
                    className={`min-h-12 rounded-2xl border px-4 py-3 text-left transition ${isTried ? 'border-red/40 bg-red/5 line-through opacity-60' : 'border-line hover:border-ink hover:bg-surface-2'}`}
                  >
                    <span lang="de" className="font-medium">
                      {r.de}
                    </span>
                    {showEn && <span className="mt-0.5 block text-sm text-muted">{r.en}</span>}
                  </button>
                )
              })}
            </div>
            <div aria-live="assertive">
              {wrong && (
                <div className="k-pop mt-4 rounded-2xl border border-red/40 bg-red/10 px-4 py-3">
                  <p className="font-semibold text-[color-mix(in_oklab,var(--red)_72%,var(--ink))]">Try another reply</p>
                  <p className="mt-1 text-ink-2">{wrong.feedback}</p>
                </div>
              )}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </section>

      {done && (
        <div className="mt-8">
          <ResultScreen
            score={firstTry / Math.max(1, turns)}
            title={`${firstTry} of ${turns} replies right first time`}
            detail="Review the phrases below, then run it again until it feels natural."
          >
            <Takeaways slug={rp.slug} items={rp.takeaways} prefix="rp" />
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={restart}>
                Play again
              </button>
              <Link to="/app/work" className="btn btn-ghost">
                More role-plays
              </Link>
            </div>
          </ResultScreen>
        </div>
      )}
    </div>
  )
}

export function Takeaways({ slug, items, prefix }: { slug: string; items: Phrase[]; prefix: string }) {
  const cards = useStore((s) => s.cards)
  const have = useMemo(() => new Set(cards.map((c) => c.id)), [cards])
  const id = (p: Phrase) => `${prefix}:${slug}:${p.de}`
  const missing = items.filter((p) => !have.has(id(p)))
  if (items.length === 0) return null
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="display text-xl font-semibold">Phrases to keep</h3>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={missing.length === 0}
          onClick={() => {
            const now = Date.now()
            recordActivity(3, missing.map((p) => newCard(id(p), 'phrase', p.de, p.en, now)))
          }}
        >
          {missing.length === 0 ? 'All in Review ✓' : `Add ${missing.length} to Review`}
        </button>
      </div>
      <ul className="divide-y divide-line">
        {items.map((p) => (
          <li key={p.de} className="flex items-start gap-3 py-3">
            <Speak text={p.de} size="sm" />
            <div>
              <p lang="de" className="font-medium">
                {p.de}
              </p>
              <p className="text-sm text-muted">
                {p.en}
                {p.note ? ` · ${p.note}` : ''}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------- Writing template ---------------- */

function WriteRoute() {
  const { slug } = useParams()
  const t = templates.find((x) => x.slug === slug)
  if (!t) return <NotFound what="template" back="/app/work#writing" backLabel="Work studio" />
  return <TemplateEditor key={t.slug} t={t} />
}

function TemplateEditor({ t }: { t: WritingTemplate }) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [showEn, setShowEn] = useState(false)
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')
  const labels = useMemo(() => Object.fromEntries(t.fields.map((f) => [f.key, f.label])), [t])
  const parts = useMemo(() => t.template.split(/(\{[a-zA-Z0-9_]+\})/g), [t])
  const empty = t.fields.filter((f) => !values[f.key]?.trim())

  const text = parts
    .map((p) => {
      const m = p.match(/^\{([a-zA-Z0-9_]+)\}$/)
      if (!m) return p
      const v = values[m[1]!]?.trim()
      return v || `[${labels[m[1]!] ?? m[1]}]`
    })
    .join('')

  const copy = async () => {
    const ok = await copyText(text)
    setCopied(ok ? 'ok' : 'fail')
    if (ok) recordActivity(3)
    window.setTimeout(() => setCopied(''), 3000)
  }

  return (
    <div>
      <BackLink to="/app/work">Work studio</BackLink>
      <PageHeader eyebrow={`Writing template · ${t.level}`} title={t.title}>
        <p>{t.situation}</p>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <form className="card flex flex-col gap-4 p-5" onSubmit={(e) => e.preventDefault()} aria-label="Fill in the template">
          <div className="flex items-center justify-between gap-2">
            <h2 className="display text-xl font-semibold">Your details</h2>
            <button type="button" className="btn btn-ghost text-sm" onClick={() => setValues(Object.fromEntries(t.fields.map((f) => [f.key, f.example])))}>
              Use examples
            </button>
          </div>
          {t.fields.map((f) => (
            <div key={f.key}>
              <label htmlFor={`f-${f.key}`} className="mb-1 block text-sm font-semibold">
                {f.label}
              </label>
              <input id={`f-${f.key}`} className="input" lang="de" placeholder={f.example} value={values[f.key] ?? ''} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} autoComplete="off" />
            </div>
          ))}
          {t.fields.length > 0 && (
            <button type="button" className="btn btn-ghost self-start" onClick={() => setValues({})}>
              Clear
            </button>
          )}
        </form>

        <div className="flex flex-col gap-4">
          <section className="card p-5" aria-labelledby="preview-h">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="preview-h" className="display text-xl font-semibold">
                Preview
              </h2>
              <div className="flex gap-2">
                <button type="button" className={`btn ${showEn ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={showEn} onClick={() => setShowEn((v) => !v)}>
                  English
                </button>
                <button type="button" className="btn btn-red" onClick={copy}>
                  Copy text
                </button>
              </div>
            </div>
            <p aria-live="polite" className="mb-2 min-h-5 text-sm">
              {copied === 'ok' ? (empty.length ? `Copied. ${empty.length} empty ${empty.length === 1 ? 'field is' : 'fields are'} marked in [brackets].` : 'Copied to clipboard.') : copied === 'fail' ? 'Copy did not work in this browser. Select the text and copy it by hand.' : ''}
            </p>
            <div lang="de" className="whitespace-pre-wrap rounded-2xl bg-surface-2 p-4 leading-relaxed">
              {parts.map((p, i) => {
                const m = p.match(/^\{([a-zA-Z0-9_]+)\}$/)
                if (!m) return <span key={i}>{p}</span>
                const v = values[m[1]!]?.trim()
                return v ? (
                  <mark key={i} className="rounded bg-yellow/40 px-0.5 text-ink">
                    {v}
                  </mark>
                ) : (
                  <span key={i} className="rounded border border-dashed border-ink/30 px-1 text-muted">
                    {labels[m[1]!] ?? m[1]}
                  </span>
                )
              })}
            </div>
            {showEn && (
              <div className="mt-4 rounded-2xl border border-line p-4">
                <p className="eyebrow mb-2">English meaning</p>
                <p className="whitespace-pre-wrap text-ink-2">{t.en}</p>
              </div>
            )}
          </section>
          {t.tips.length > 0 && (
            <section className="card p-5" aria-labelledby="tips-h">
              <h2 id="tips-h" className="display mb-3 text-xl font-semibold">
                Tips
              </h2>
              <ul className="flex flex-col gap-2">
                {t.tips.map((tip) => (
                  <li key={tip} className="flex gap-3 text-ink-2">
                    <span className="mt-2 h-2 w-2 shrink-0 bg-red" aria-hidden="true" />
                    <span>
                      <Rich text={tip} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Interview ---------------- */

function Interview() {
  const profile = useStore((s) => s.profile)
  const tracks = useMemo(() => [...new Set(interviewQuestions.map((q) => q.track))].filter((t) => !GENERIC_TRACKS.has(t)), [])
  const [track, setTrack] = useState<string>(() => (profile && tracks.includes(profile.track) ? profile.track : 'all'))
  const list = useMemo(() => (track === 'all' ? interviewQuestions : interviewQuestions.filter((q) => q.track === track || GENERIC_TRACKS.has(q.track))), [track])
  const [i, setI] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [timer, setTimer] = useState(false)
  const [left, setLeft] = useState(30)
  const [revealedOnce, setRevealedOnce] = useState<Set<string>>(() => new Set())
  const q = list[Math.min(i, list.length - 1)]

  useEffect(() => {
    setLeft(30)
  }, [i, track, timer])
  useEffect(() => {
    if (!timer || revealed || left <= 0) return
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => window.clearTimeout(t)
  }, [timer, revealed, left])

  const go = (d: number) => {
    setRevealed(false)
    setI((n) => Math.max(0, Math.min(list.length - 1, n + d)))
  }
  const reveal = () => {
    setRevealed(true)
    if (q && !revealedOnce.has(q.de)) {
      setRevealedOnce((s) => new Set(s).add(q.de))
      recordActivity(2)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink to="/app/work">Work studio</BackLink>
      <PageHeader eyebrow="Interview trainer" title="Your answers, in German">
        <p>Read or listen to the question, answer out loud first, then compare with the model and adapt it to your story.</p>
      </PageHeader>

      {tracks.length > 0 && (
        <div className="scrollbar-none -mx-1 mb-6 flex gap-2 overflow-x-auto px-1" role="group" aria-label="Filter by track">
          {['all', ...tracks].map((t) => (
            <button key={t} type="button" aria-pressed={track === t} className={`btn shrink-0 ${track === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => { setTrack(t); setI(0); setRevealed(false) }}>
              {t === 'all' ? 'All questions' : trackLabel(t)}
            </button>
          ))}
        </div>
      )}

      {!q ? (
        <EmptyState title="No questions for this track yet">
          <p>Choose “All questions” to practise the general ones.</p>
        </EmptyState>
      ) : (
        <section className="card p-6 md:p-8" aria-labelledby="iv-q">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">
              Question {Math.min(i, list.length - 1) + 1} of {list.length} · {trackLabel(q.track)}
            </p>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" className="h-5 w-5 accent-[var(--red)]" checked={timer} onChange={(e) => setTimer(e.target.checked)} />
              30-second think timer
            </label>
          </div>
          <div className="flex items-start gap-4">
            <Speak text={q.de} size="lg" />
            <div>
              <h2 id="iv-q" lang="de" className="display text-2xl font-semibold leading-snug md:text-3xl">
                {q.de}
              </h2>
              <p className="mt-1 text-muted">{q.en}</p>
            </div>
          </div>

          {timer && !revealed && (
            <div className="mt-6" aria-live={left === 0 ? 'polite' : 'off'}>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Thinking time" aria-valuemin={0} aria-valuemax={30} aria-valuenow={left}>
                <div className="h-full bg-yellow transition-[width] duration-1000 ease-linear" style={{ width: `${(left / 30) * 100}%` }} />
              </div>
              <p className="mt-2 text-sm text-muted">{left > 0 ? `${left}s to plan your answer. Say it out loud.` : 'Time is up. Give your answer, then reveal the model.'}</p>
            </div>
          )}

          {!revealed ? (
            <button type="button" className="btn btn-primary mt-6" onClick={reveal}>
              Show model answer
            </button>
          ) : (
            <Appear className="mt-6 flex flex-col gap-4">
              <div className="rounded-2xl bg-surface-2 p-5">
                <p className="eyebrow mb-2">Model answer</p>
                <div className="flex items-start gap-3">
                  <Speak text={q.model.de} />
                  <div>
                    <p lang="de" className="text-lg font-medium leading-relaxed">
                      {q.model.de}
                    </p>
                    <p className="mt-1 text-sm text-muted">{q.model.en}</p>
                  </div>
                </div>
              </div>
              <p className="rounded-2xl border border-line p-4 text-ink-2">
                <strong className="text-ink">Tip: </strong>
                <Rich text={q.tip} />
              </p>
              <div>
                <p className="mb-2 font-semibold">Practise saying it</p>
                <SayIt key={q.de} target={q.model.de} />
              </div>
            </Appear>
          )}

          <div className="mt-8 flex justify-between gap-2 border-t border-line pt-5">
            <button type="button" className="btn btn-ghost" onClick={() => go(-1)} disabled={i === 0}>
              ← Previous
            </button>
            <button type="button" className="btn btn-primary" onClick={() => go(1)} disabled={i >= list.length - 1}>
              Next question →
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
