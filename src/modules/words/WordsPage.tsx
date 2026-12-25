import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { decks } from '@/content/vocab'
import type { Deck, Gender, Word } from '@/content/types'
import { PageHeader } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { Noun, genderLabel } from '@/components/Noun'
import { newCard } from '@/lib/srs'
import { levelIndex, recordActivity, useStore } from '@/lib/store'
import { shuffled } from '@/lib/match'
import { Appear, ArtTile, BackLink, EmptyState, Feedback, NotFound, ProgressRing, ResultScreen, Tabs, TabPanel, trackLabel } from '@/modules/tools/kit'
import { genderTip } from './gender'

const cardId = (deck: string, w: Word) => `w:${deck}:${w.de}`
const front = (w: Word) => (w.gender ? `${w.gender} ${w.de}` : w.de)

export function WordsPage() {
  return (
    <Routes>
      <Route index element={<DeckIndex />} />
      <Route path=":deck" element={<DeckView />} />
    </Routes>
  )
}

/* ---------------- Index ---------------- */

function DeckIndex() {
  const profile = useStore((s) => s.profile)
  const cardIds = useStore((s) => s.cards)
  const inReview = useMemo(() => new Set(cardIds.map((c) => c.id)), [cardIds])
  const [filter, setFilter] = useState<string>('all')

  const ordered = useMemo(() => {
    const rank = (d: Deck) => {
      if (profile && d.track === profile.track) return 0
      if (profile?.country === 'CH' && d.track === 'swiss') return 1
      if (d.track === 'daily' || d.track === 'bureaucracy') return 2
      return 3
    }
    return [...decks].sort((a, b) => rank(a) - rank(b) || levelIndex(a.level) - levelIndex(b.level) || a.title.localeCompare(b.title))
  }, [profile])

  const tracks = useMemo(() => [...new Set(ordered.map((d) => d.track))], [ordered])
  const shown = filter === 'all' ? ordered : ordered.filter((d) => d.track === filter)
  const totalWords = decks.reduce((n, d) => n + d.words.length, 0)

  return (
    <div>
      <PageHeader eyebrow="Words" title="Vocabulary that gets you hired">
        <p>
          {decks.length} decks, {totalWords} words, each noun with its article. {profile ? `Decks for ${trackLabel(profile.track)} come first.` : 'Set your track in onboarding to see your decks first.'}
        </p>
      </PageHeader>

      {decks.length === 0 ? (
        <EmptyState title="Decks are on their way">
          <p>No vocabulary decks are available yet.</p>
        </EmptyState>
      ) : (
        <>
          <div className="scrollbar-none -mx-1 mb-6 flex gap-2 overflow-x-auto px-1" role="group" aria-label="Filter decks by track">
            {['all', ...tracks].map((t) => (
              <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)} className={`btn shrink-0 ${filter === t ? 'btn-primary' : 'btn-ghost'}`}>
                {t === 'all' ? 'All decks' : trackLabel(t)}
              </button>
            ))}
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((d, i) => {
              const added = d.words.filter((w) => inReview.has(cardId(d.slug, w))).length
              const mine = profile && d.track === profile.track
              return (
                <li key={d.slug}>
                  <Appear delay={Math.min(i, 9) * 0.04} className="h-full">
                    <Link to={d.slug} className="card card-hover group flex h-full flex-col overflow-hidden">
                      <ArtTile slug={d.slug} className="h-24" />
                      <div className="flex flex-1 flex-col gap-2 p-5">
                        <div className="flex flex-wrap gap-2">
                          <span className="chip">{d.level}</span>
                          <span className="chip">{trackLabel(d.track)}</span>
                          {mine && <span className="chip border-transparent bg-yellow text-[#16140f]">For you</span>}
                        </div>
                        <h2 className="display text-xl font-semibold group-hover:underline">{d.title}</h2>
                        <p className="text-sm text-ink-2">{d.blurb}</p>
                        <div className="mt-auto flex items-center justify-between pt-3 text-sm text-muted">
                          <span>{d.words.length} words</span>
                          <span>{added > 0 ? `${added}/${d.words.length} in Review` : 'Not in Review yet'}</span>
                        </div>
                      </div>
                    </Link>
                  </Appear>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

/* ---------------- Deck ---------------- */

type TabKey = 'browse' | 'learn' | 'gender' | 'quiz'

function DeckView() {
  const { deck: slug } = useParams()
  const deck = decks.find((d) => d.slug === slug)
  const [tab, setTab] = useState<TabKey>('browse')
  if (!deck) return <NotFound what="deck" back="/app/words" backLabel="All decks" />
  const nouns = deck.words.filter((w) => w.pos === 'noun' && w.gender)
  return (
    <div>
      <BackLink to="/app/words">All decks</BackLink>
      <header className="mb-6 flex items-start gap-5">
        <ArtTile slug={deck.slug} className="hidden h-24 w-24 shrink-0 rounded-2xl sm:block" />
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="chip">{deck.level}</span>
            <span className="chip">{trackLabel(deck.track)}</span>
            <span className="chip">{deck.words.length} words</span>
          </div>
          <h1 className="display mt-3 text-4xl font-semibold leading-tight md:text-5xl">{deck.title}</h1>
          <p className="mt-2 max-w-2xl text-ink-2">{deck.blurb}</p>
        </div>
      </header>
      <Tabs
        idBase="deck"
        label="Deck modes"
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'browse', label: 'Browse' },
          { key: 'learn', label: 'Flashcards' },
          { key: 'gender', label: 'der · die · das', disabled: nouns.length === 0 },
          { key: 'quiz', label: 'Quiz', disabled: deck.words.length < 2 },
        ]}
      />
      <TabPanel idBase="deck" k={tab}>
        {tab === 'browse' && <Browse deck={deck} />}
        {tab === 'learn' && <Flashcards deck={deck} />}
        {tab === 'gender' && <GenderGame deck={deck} nouns={nouns} />}
        {tab === 'quiz' && <Quiz deck={deck} />}
      </TabPanel>
    </div>
  )
}

function Browse({ deck }: { deck: Deck }) {
  const cards = useStore((s) => s.cards)
  const have = useMemo(() => new Set(cards.map((c) => c.id)), [cards])
  const missing = deck.words.filter((w) => !have.has(cardId(deck.slug, w)))
  const [msg, setMsg] = useState('')

  const addAll = () => {
    const now = Date.now()
    const fresh = missing.map((w) => newCard(cardId(deck.slug, w), 'word', front(w), w.en, now))
    recordActivity(5, fresh)
    setMsg(`${fresh.length} ${fresh.length === 1 ? 'word' : 'words'} added to Review.`)
  }

  return (
    <div>
      <div className="card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <ProgressRing value={(deck.words.length - missing.length) / Math.max(1, deck.words.length)} label={`${deck.words.length - missing.length} of ${deck.words.length} words in Review`} />
          <div>
            <p className="font-semibold">Spaced review</p>
            <p className="text-sm text-ink-2">{missing.length === 0 ? 'Every word in this deck is in your Review queue.' : 'Add this deck and Kommpass will bring each word back just before you forget it.'}</p>
          </div>
        </div>
        {missing.length > 0 ? (
          <button type="button" className="btn btn-primary" onClick={addAll}>
            Add {missing.length === deck.words.length ? 'deck' : `${missing.length} new`} to Review
          </button>
        ) : (
          <Link to="/app/review" className="btn btn-ghost">
            Go to Review
          </Link>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {msg}
      </p>
      <ul className="card divide-y divide-line">
        {deck.words.map((w) => (
          <li key={w.de} className="flex items-start gap-4 p-4">
            <Speak text={front(w)} label={`Listen: ${front(w)}`} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p lang="de" className="text-lg">
                  <Noun de={w.de} gender={w.gender} className="font-semibold" />
                </p>
                {w.plural && w.plural !== '—' && (
                  <span lang="de" className="text-sm text-muted">
                    Pl. die {w.plural}
                  </span>
                )}
                {w.pos !== 'noun' && <span className="chip">{w.pos}</span>}
              </div>
              <p className="text-ink-2">{w.en}</p>
              {w.example && (
                <div className="mt-2 flex items-start gap-2 text-sm">
                  <Speak text={w.example.de} size="sm" />
                  <div>
                    <p lang="de" className="text-ink">
                      {w.example.de}
                    </p>
                    <p className="text-muted">{w.example.en}</p>
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------- Flashcards ---------------- */

function Flashcards({ deck }: { deck: Deck }) {
  const [seed, setSeed] = useState(0)
  const words = useMemo(() => (seed === 0 ? deck.words : shuffled(deck.words, `${deck.slug}-${seed}`)), [deck, seed])
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [seen, setSeen] = useState<Set<number>>(() => new Set())
  const reduce = useReducedMotion()
  const w = words[i]

  const go = (d: number) => {
    setFlipped(false)
    setI((n) => Math.max(0, Math.min(words.length - 1, n + d)))
  }
  const flip = () => {
    setFlipped((f) => !f)
    if (!seen.has(i)) {
      setSeen((s) => new Set(s).add(i))
      recordActivity(1)
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        flip()
      } else return
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!w) return <EmptyState title="This deck has no words yet" />

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span aria-live="polite">
          Card {i + 1} of {words.length}
        </span>
        <button type="button" className="btn btn-ghost" onClick={() => { setSeed((s) => s + 1); setI(0); setFlipped(false) }}>
          Shuffle
        </button>
      </div>
      <div className="[perspective:1200px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.button
            key={`${i}-${flipped}`}
            type="button"
            onClick={flip}
            aria-label={flipped ? `Meaning: ${w.en}. Press to show the German side.` : `German: ${front(w)}. Press to show the meaning.`}
            className="card flex min-h-72 w-full flex-col items-center justify-center gap-4 p-8 text-center"
            initial={reduce ? { opacity: 0 } : { rotateY: flipped ? -90 : 90, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { rotateY: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { rotateY: flipped ? 90 : -90, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {!flipped ? (
              <>
                <p className="eyebrow">German</p>
                <p lang="de" className="display text-4xl font-semibold md:text-5xl">
                  <Noun de={w.de} gender={w.gender} />
                </p>
                {w.plural && w.plural !== '—' && <p lang="de" className="text-muted">Pl. die {w.plural}</p>}
                <p className="text-sm text-muted">Tap or press Space to flip</p>
              </>
            ) : (
              <>
                <p className="eyebrow">Meaning</p>
                <p className="display text-3xl font-semibold">{w.en}</p>
                {w.example && (
                  <div className="mt-2">
                    <p lang="de" className="text-ink">
                      {w.example.de}
                    </p>
                    <p className="text-sm text-muted">{w.example.en}</p>
                  </div>
                )}
              </>
            )}
          </motion.button>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => go(-1)} disabled={i === 0}>
          ← Previous
        </button>
        <Speak text={flipped && w.example ? w.example.de : front(w)} size="lg" label={`Listen: ${flipped && w.example ? w.example.de : front(w)}`} />
        <button type="button" className="btn btn-primary" onClick={() => go(1)} disabled={i === words.length - 1}>
          Next →
        </button>
      </div>
      <p className="mt-4 text-center text-sm text-muted">Keyboard: ← → to move, Space to flip.</p>
    </div>
  )
}

/* ---------------- der / die / das ---------------- */

const GENDERS: Gender[] = ['der', 'die', 'das']
const genderBtn: Record<Gender, string> = {
  der: 'bg-der text-on-accent',
  die: 'bg-die text-on-accent',
  das: 'bg-[color-mix(in_oklab,var(--das)_85%,black)] text-on-accent',
}

function GenderGame({ deck, nouns }: { deck: Deck; nouns: Word[] }) {
  const [round, setRound] = useState(0)
  const order = useMemo(() => shuffled(nouns, `${deck.slug}-g-${round}`), [nouns, deck.slug, round])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<Gender | null>(null)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(0)
  const [right, setRight] = useState(0)
  const w = order[i]

  const choose = (g: Gender) => {
    if (picked || !w) return
    setPicked(g)
    if (g === w.gender) {
      setRight((r) => r + 1)
      setStreak((s) => {
        const n = s + 1
        setBest((b) => Math.max(b, n))
        return n
      })
      recordActivity(1)
    } else setStreak(0)
  }
  const next = () => {
    setPicked(null)
    setI((n) => n + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return
      if (!picked && ['1', '2', '3'].includes(e.key)) choose(GENDERS[Number(e.key) - 1]!)
      else if (picked && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!w)
    return (
      <ResultScreen score={right / Math.max(1, order.length)} title={`${right} of ${order.length} articles right`} detail={`Best streak: ${best}. Articles stick through repetition. Play again and watch the endings.`}>
        <button type="button" className="btn btn-primary" onClick={() => { setRound((r) => r + 1); setI(0); setRight(0); setStreak(0); setPicked(null) }}>
          Play again
        </button>
      </ResultScreen>
    )

  const ok = picked ? picked === w.gender : null
  const tip = picked && w.gender ? genderTip(w.de, w.gender) : null
  return (
    <section className="mx-auto max-w-xl" aria-labelledby="gg-title">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-muted">
          {i + 1} / {order.length}
        </span>
        <span className="chip" aria-live="polite">
          Streak {streak}
          {best > 0 ? ` · best ${best}` : ''}
        </span>
      </div>
      <div className="card flex min-h-48 flex-col items-center justify-center gap-3 p-8 text-center">
        <h2 id="gg-title" className="eyebrow">
          Which article?
        </h2>
        <p lang="de" className="display text-5xl font-semibold">
          {picked ? <Noun de={w.de} gender={w.gender} /> : <>___ {w.de}</>}
        </p>
        <p className="text-muted">{w.en}</p>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {GENDERS.map((g, n) => {
          const dim = picked && g !== w.gender && g !== picked
          return (
            <button
              key={g}
              type="button"
              lang="de"
              onClick={() => choose(g)}
              aria-disabled={!!picked}
              className={`flex min-h-20 flex-col items-center justify-center rounded-2xl text-2xl font-semibold transition active:scale-95 ${genderBtn[g]} ${dim ? 'opacity-30' : ''} ${picked && g === picked && g !== w.gender ? 'ring-4 ring-ink/40 line-through' : ''} ${picked && g === w.gender ? 'ring-4 ring-ink' : ''}`}
            >
              {g}
              <span className="text-xs font-medium opacity-90">
                {n + 1} · {genderLabel[g]}
              </span>
            </button>
          )
        })}
      </div>
      <Feedback ok={ok}>
        <p lang="de">
          It's <Noun de={w.de} gender={w.gender} className="font-semibold" />
          {w.plural && w.plural !== '—' ? `, plural die ${w.plural}` : ''}.
        </p>
        {tip && (
          <p className={`mt-2 text-sm ${tip.exception ? 'text-ink' : ''}`}>
            <span className="chip mr-2">Patterns, with exceptions</span>
            {tip.text}
          </p>
        )}
      </Feedback>
      {picked && (
        <div className="mt-4 flex items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={next} autoFocus>
            Next
          </button>
          <Speak text={`${w.gender} ${w.de}`} />
        </div>
      )}
      <p className="mt-4 text-sm text-muted">Keyboard: 1 der, 2 die, 3 das, Enter for next. No timer: take your time.</p>
    </section>
  )
}

/* ---------------- Quiz ---------------- */

function Quiz({ deck }: { deck: Deck }) {
  const [round, setRound] = useState(0)
  const questions = useMemo(() => {
    const pool = shuffled(deck.words, `${deck.slug}-q-${round}`).slice(0, 10)
    return pool.map((w) => {
      const others = shuffled(
        deck.words.filter((x) => x.en !== w.en),
        `${w.de}-${round}`,
      )
        .map((x) => x.en)
        .filter((en, idx, arr) => arr.indexOf(en) === idx)
        .slice(0, 3)
      return { w, options: shuffled([w.en, ...others], `${w.de}-o-${round}`) }
    })
  }, [deck, round])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const q = questions[i]

  const choose = (o: string) => {
    if (picked || !q) return
    setPicked(o)
    if (o === q.w.en) setScore((s) => s + 1)
  }
  const next = () => {
    setPicked(null)
    if (i + 1 >= questions.length) recordActivity(Math.round((score / Math.max(1, questions.length)) * 10))
    setI((n) => n + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!q || picked) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return
      const n = Number(e.key)
      if (n >= 1 && n <= q.options.length) choose(q.options[n - 1]!)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!q)
    return (
      <ResultScreen score={score / Math.max(1, questions.length)} title={`${score} of ${questions.length} meanings right`} detail="Words you missed will come back faster if you add this deck to Review.">
        <button type="button" className="btn btn-primary" onClick={() => { setRound((r) => r + 1); setI(0); setScore(0) }}>
          New quiz
        </button>
      </ResultScreen>
    )

  return (
    <section className="mx-auto max-w-xl" aria-labelledby="quiz-q">
      <p className="mb-3 text-sm text-muted">
        Question {i + 1} of {questions.length}
      </p>
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <p className="eyebrow">What does this mean?</p>
        <p id="quiz-q" lang="de" className="display text-4xl font-semibold">
          <Noun de={q.w.de} gender={q.w.gender} />
        </p>
        <Speak text={front(q.w)} />
      </div>
      <div className="mt-4 grid gap-3">
        {q.options.map((o, n) => {
          const state = picked ? (o === q.w.en ? 'border-green bg-green/10' : o === picked ? 'border-red bg-red/10' : 'opacity-50') : 'hover:bg-surface-2'
          return (
            <button key={o} type="button" onClick={() => choose(o)} aria-disabled={!!picked} className={`flex min-h-14 items-center gap-3 rounded-2xl border border-line px-4 text-left font-medium transition ${state}`}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm" aria-hidden="true">
                {n + 1}
              </span>
              {o}
            </button>
          )
        })}
      </div>
      <Feedback ok={picked ? picked === q.w.en : null}>
        {q.w.example && (
          <p lang="de">
            {q.w.example.de} <span className="text-muted">({q.w.example.en})</span>
          </p>
        )}
      </Feedback>
      {picked && (
        <button type="button" className="btn btn-primary mt-4" onClick={next} autoFocus>
          {i + 1 < questions.length ? 'Next' : 'See result'}
        </button>
      )}
    </section>
  )
}
