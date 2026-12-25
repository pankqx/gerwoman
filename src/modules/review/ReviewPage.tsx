import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bauhaus, hashSeed } from '@/components/Art'
import { PageHeader } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { dueCards, review, type Card, type Grade } from '@/lib/srs'
import { load, update, useStore, withXp } from '@/lib/store'

const GRADES: { g: Grade; label: string; cls: string }[] = [
  { g: 0, label: 'Again', cls: 'border-red text-red' },
  { g: 1, label: 'Hard', cls: 'border-yellow' },
  { g: 2, label: 'Good', cls: 'border-blue text-blue' },
  { g: 3, label: 'Easy', cls: 'border-green text-green' },
]

function intervalLabel(card: Card, g: Grade): string {
  const next = review(card, g)
  if (g === 0) return '10 min'
  return next.interval === 1 ? '1 day' : `${next.interval} days`
}

function whenLabel(due: number): string {
  const ms = due - Date.now()
  if (ms <= 0) return 'now'
  const min = Math.round(ms / 60_000)
  if (min < 60) return `in ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `in ${h} ${h === 1 ? 'hour' : 'hours'}`
  const d = Math.round(h / 24)
  return d === 1 ? 'tomorrow' : `in ${d} days`
}

export function ReviewPage() {
  const cards = useStore((s) => s.cards)
  // The queue is fixed when the session starts, so grading doesn't reshuffle the screen.
  const [queue, setQueue] = useState<string[]>(() => dueCards(load().cards).map((c) => c.id))
  const [pos, setPos] = useState(0)
  const [shown, setShown] = useState(false)
  const [done, setDone] = useState(0)
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])
  const current = queue[pos] !== undefined ? byId.get(queue[pos]!) : undefined

  const grade = useCallback(
    (g: Grade) => {
      if (!current || !shown) return
      const updated = review(current, g)
      update((s) => withXp({ ...s, cards: s.cards.map((c) => (c.id === current.id ? updated : c)) }, g === 0 ? 0 : 1))
      if (g === 0) setQueue((q) => [...q, current.id])
      setDone((n) => n + 1)
      setShown(false)
      setPos((p) => p + 1)
    },
    [current, shown],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey) return
      if (!shown && (e.key === ' ' || (e.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A'))) {
        if (current) {
          e.preventDefault()
          setShown(true)
        }
      } else if (shown && /^[1-4]$/.test(e.key)) grade((Number(e.key) - 1) as Grade)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, current, grade])

  const total = cards.length
  const phrases = cards.filter((c) => c.type === 'phrase').length
  const words = total - phrases
  const nextDue = cards.length ? Math.min(...cards.map((c) => c.due)) : null
  const remaining = queue.length - pos

  const header = (
    <PageHeader
      eyebrow="Review"
      title={current ? 'Wiederholen.' : 'Review'}
      aside={
        <ul className="flex flex-wrap gap-2 text-sm">
          <li className="chip">{phrases} phrases</li>
          <li className="chip">{words} words</li>
        </ul>
      }
    >
      Spaced repetition brings each card back just before you would forget it.
    </PageHeader>
  )

  if (!current) {
    return (
      <div>
        {header}
        <div className="card mx-auto flex max-w-xl flex-col items-center p-8 text-center md:p-12">
          <div className="relative mb-6 h-28 w-28" aria-hidden="true">
            <span className="k-pop absolute inset-0 rounded-full bg-green" />
            <span className="k-pop absolute bottom-0 right-0 h-10 w-10 bg-yellow [animation-delay:0.15s]" />
          </div>
          {total === 0 ? (
            <>
              <h2 className="display text-3xl font-semibold">Nothing to review yet</h2>
              <p className="mt-3 text-ink-2">Finish a lesson and its phrases land here. You can also add words from a deck.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/app/course" className="btn btn-primary">
                  Open the course
                </Link>
                <Link to="/app/words" className="btn btn-ghost">
                  Browse words
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="display text-3xl font-semibold">All caught up</h2>
              <p className="mt-3 text-ink-2">
                {done > 0 ? `You reviewed ${done} ${done === 1 ? 'card' : 'cards'}. ` : ''}
                {nextDue !== null ? `Next card is due ${whenLabel(nextDue)}.` : ''}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {dueCards(cards).length > 0 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setQueue(dueCards(load().cards).map((c) => c.id))
                      setPos(0)
                    }}
                  >
                    Review the {dueCards(cards).length} due now
                  </button>
                ) : (
                  <Link to="/app" className="btn btn-primary">
                    Back to Today
                  </Link>
                )}
                <Link to="/app/course" className="btn btn-ghost">
                  Learn something new
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  const progress = pos / Math.max(1, queue.length)

  return (
    <div>
      {header}
      <div className="mx-auto max-w-2xl">
        <div className="mb-5 flex items-center gap-4">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Review progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={pos}>
            <motion.div className="h-full rounded-full bg-blue" initial={false} animate={{ width: `${Math.max(3, progress * 100)}%` }} />
          </div>
          <p className="display text-sm font-semibold tabular-nums text-ink-2">
            {pos + 1} / {queue.length}
          </p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={`${current.id}-${pos}`}
            initial={{ opacity: 0, rotateX: -8, y: 16 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="card overflow-hidden"
            aria-label="Review card"
          >
            <div className="flex h-3" aria-hidden="true">
              <div className="w-1/3">
                <Bauhaus seed={hashSeed(current.id)} className="h-full w-full" />
              </div>
              <div className="flex-1 bg-surface-2" />
            </div>
            <div className="flex min-h-[16rem] flex-col items-center justify-center gap-5 p-8 text-center">
              <span className="chip">{current.type === 'phrase' ? 'Phrase' : 'Word'}</span>
              <p lang="de" className="display break-words text-3xl font-semibold leading-snug md:text-4xl">
                {current.front}
              </p>
              <Speak text={current.front} size="lg" />
              <div aria-live="polite" className="min-h-[2rem]">
                {shown && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="break-words text-xl text-ink-2">
                    {current.back}
                  </motion.p>
                )}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>

        <div className="pb-safe mt-5">
          {!shown ? (
            <button type="button" className="btn btn-primary min-h-14 w-full text-base" onClick={() => setShown(true)}>
              Show answer
            </button>
          ) : (
            <div role="group" aria-label="How well did you know it?" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {GRADES.map(({ g, label, cls }, i) => (
                <button key={g} type="button" onClick={() => grade(g)} className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 bg-surface font-semibold transition hover:bg-surface-2 ${cls}`}>
                  <span>
                    <span className="sr-only">Key {i + 1}: </span>
                    {label}
                  </span>
                  <span className="text-xs font-medium text-muted">{intervalLabel(current, g)}</span>
                </button>
              ))}
            </div>
          )}
          <p className="mt-3 text-center text-xs text-muted">
            {remaining} left · Keys: Space to reveal, 1–4 to grade
          </p>
        </div>
      </div>
    </div>
  )
}
