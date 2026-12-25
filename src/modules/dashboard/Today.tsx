import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import type { Deck, Guide, Level, RolePlay, Word } from '@/content/types'
import { levelInfo, levelProgress, levels, nextLesson } from '@/content/course'
import { guides as allGuides } from '@/content/hub'
import { rolePlays as allRolePlays } from '@/content/work'
import { decks as allDecks } from '@/content/vocab'
import { Bauhaus, hashSeed } from '@/components/Art'
import { Noun } from '@/components/Noun'
import { Speak } from '@/components/Speak'
import { dueCards } from '@/lib/srs'
import { levelIndex, streak, today, useStore, xpToday } from '@/lib/store'
import { trackOptions } from '@/modules/onboarding/tracks'

const guides: Guide[] = Array.isArray(allGuides) ? allGuides : []
const rolePlays: RolePlay[] = Array.isArray(allRolePlays) ? allRolePlays : []
const decks: Deck[] = Array.isArray(allDecks) ? allDecks : []

/** Days since 1 Jan 2026 (local), so daily picks change once a day and are the same all day. */
function dayNumber(d = new Date()): number {
  const start = new Date(2026, 0, 1)
  return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - start.getTime()) / 86_400_000)
}

function pick<T>(items: T[], salt: number): T | undefined {
  if (!items.length) return undefined
  return items[(((dayNumber() + salt) % items.length) + items.length) % items.length]
}

function greeting(h = new Date().getHours()): string {
  if (h < 11) return 'Guten Morgen'
  if (h < 18) return 'Guten Tag'
  return 'Guten Abend'
}

function wordOfTheDay(track: string, level: Level): { word: Word; deck: Deck } | undefined {
  const fitting = decks.filter((d) => (d.track === track || d.track === 'daily') && levelIndex(d.level) <= Math.max(levelIndex(level), 0) + 1)
  const pool = (fitting.length ? fitting : decks).flatMap((deck) => deck.words.map((word) => ({ word, deck })))
  return pick(pool, 7)
}

function GoalRing({ value, goal }: { value: number; goal: number }) {
  const reduce = useReducedMotion()
  const pct = Math.min(1, value / Math.max(1, goal))
  const r = 44
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <circle cx="50" cy="50" r="49" fill="var(--surface-2)" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--yellow)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          transform="rotate(-90 50 50)"
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: reduce ? 0 : 1, ease: 'easeOut' }}
        />
        {pct >= 1 ? <polygon points="50,28 70,66 30,66" fill="var(--red)" /> : <rect x="40" y="40" width="20" height="20" fill={pct > 0 ? 'var(--blue)' : 'var(--line)'} transform={`rotate(${pct * 90} 50 50)`} />}
      </svg>
      <span className="sr-only">
        {value} of {goal} XP today
      </span>
    </div>
  )
}

function RouteProgress({ progress, start }: { progress: Record<string, number>; start: Level }) {
  const reduce = useReducedMotion()
  const per = levels.map((l) => ({ ...l, pct: levelProgress(l.id, progress) }))
  const overall = per.reduce((n, l) => n + l.pct, 0) / per.length
  const xs = [40, 213, 386, 560]
  return (
    <div>
      <svg viewBox="0 0 600 120" className="h-auto w-full" role="img" aria-label={`Route progress: ${per.map((l) => `${l.id} ${Math.round(l.pct * 100)}%`).join(', ')}`}>
        <line x1="40" y1="50" x2="560" y2="50" stroke="var(--surface-2)" strokeWidth="12" strokeLinecap="round" />
        <motion.line
          x1="40"
          y1="50"
          x2={40 + 520 * overall}
          y2="50"
          stroke="var(--ink)"
          strokeWidth="12"
          strokeLinecap="round"
          initial={reduce ? false : { x2: 40 }}
          animate={{ x2: 40 + 520 * Math.max(overall, 0.001) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
        {per.map((l, i) => (
          <g key={l.id}>
            <circle cx={xs[i]} cy="50" r="20" fill="var(--surface)" stroke="var(--ink)" strokeWidth="5" />
            <circle cx={xs[i]} cy="50" r={6 + 8 * l.pct} fill={l.pct > 0 ? l.color : 'var(--surface-2)'} />
            <text x={xs[i]} y="98" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--ink)" className="display">
              {l.id}
            </text>
            <text x={xs[i]} y="116" textAnchor="middle" fontSize="13" fill="var(--muted)">
              {Math.round(l.pct * 100)}%{l.id === start ? ' · start' : ''}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function Row({ to, title, body, mark, cta }: { to: string; title: string; body: string; mark: ReactNode; cta: string }) {
  return (
    <li>
      <Link to={to} className="group flex min-h-16 items-center gap-4 rounded-2xl px-3 py-3 transition hover:bg-surface-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 group-hover:bg-surface" aria-hidden="true">
          {mark}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{title}</span>
          <span className="mt-0.5 block truncate text-sm text-ink-2">{body}</span>
        </span>
        <span className="hidden shrink-0 text-sm font-semibold text-blue sm:inline">{cta}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </Link>
    </li>
  )
}

export function Today() {
  const profile = useStore((s) => s.profile)
  const progress = useStore((s) => s.lessons)
  const days = useStore((s) => s.days)
  const cards = useStore((s) => s.cards)
  const xp = useStore((s) => s.xp)
  const todayXp = useStore((s) => xpToday(s))
  if (!profile) return null

  const next = nextLesson(progress, profile.start)
  const due = dueCards(cards).length
  const n = streak(days)
  const studiedToday = days.includes(today())
  const goalXp = profile.minutes * 2
  const country = profile.country
  const guide = pick(guides.filter((g) => g.country === country || g.country === 'both'), 3)
  const rolePlay = pick(
    rolePlays.filter((r) => r.track === profile.track).length ? rolePlays.filter((r) => r.track === profile.track) : rolePlays.filter((r) => levelIndex(r.level) <= levelIndex(profile.start) + 1),
    5,
  )
  const wotd = wordOfTheDay(profile.track, profile.start)
  const trackName = trackOptions.find((t) => t.id === profile.track)?.label ?? 'your field'
  const moveDays = profile.moveDate ? Math.ceil((new Date(`${profile.moveDate}T00:00:00`).getTime() - Date.now()) / 86_400_000) : null
  const done = Object.keys(progress).length
  const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div>
      <header className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">{dateLabel}</p>
          <h1 className="display mt-2 text-4xl font-semibold leading-[1.05] md:text-5xl">
            <span lang="de">{greeting()}</span>
            {profile.name ? `, ${profile.name}.` : '.'}
          </h1>
          <p className="mt-2 text-ink-2">{studiedToday ? 'Good work today. Keep the route moving.' : n > 0 ? `You’re on a ${n}-day streak. One small step keeps it going.` : 'Ten focused minutes today is a great start.'}</p>
        </div>
        <ul className="flex flex-wrap gap-2">
          <li className="chip">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${n > 0 ? 'bg-red' : 'bg-surface-2'}`} /> Streak {n} {n === 1 ? 'day' : 'days'}
          </li>
          <li className="chip">
            <span aria-hidden="true" className="h-2.5 w-2.5 bg-yellow" /> {xp} XP
          </li>
          <li className="chip">{done} {done === 1 ? 'lesson' : 'lessons'} done</li>
        </ul>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Plan */}
        <section aria-labelledby="plan-title" className="card overflow-hidden lg:col-span-2">
          {next ? (
            <Link to={`/app/lesson/${next.slug}`} className="group grid sm:grid-cols-[13rem_1fr]">
              <span className="relative block h-40 overflow-hidden sm:h-full" aria-hidden="true">
                <Bauhaus seed={hashSeed(next.slug)} className="h-full w-full transition duration-700 group-hover:scale-105" />
              </span>
              <span className="flex flex-col p-6">
                <span id="plan-title" className="eyebrow">
                  Today’s plan · {done === 0 ? 'Start here' : 'Continue'}
                </span>
                <span className="display mt-2 text-2xl font-semibold leading-tight md:text-3xl">{next.title}</span>
                <span className="mt-2 text-ink-2">{next.goal}</span>
                <span className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="btn btn-red">{done === 0 ? 'Start your first lesson' : 'Continue lesson'}</span>
                  <span className="chip" style={{ borderColor: levelInfo(next.level).color }}>
                    {next.level} · {next.unit}
                  </span>
                </span>
              </span>
            </Link>
          ) : (
            <div className="p-6">
              <p id="plan-title" className="eyebrow">Today’s plan</p>
              <p className="display mt-2 text-2xl font-semibold">You’ve finished every lesson. Wunderbar!</p>
              <p className="mt-2 text-ink-2">Keep your German fresh with reviews, role-plays and exam practice.</p>
            </div>
          )}
          <ul className="border-t border-line p-2">
            <Row
              to="/app/review"
              title={due > 0 ? `${due} ${due === 1 ? 'card' : 'cards'} to review` : 'Reviews: all caught up'}
              body={due > 0 ? 'A few minutes keeps the words you learned.' : 'New cards arrive after each lesson.'}
              cta={due > 0 ? 'Review' : 'Open'}
              mark={<span className="h-4 w-4 bg-red" />}
            />
            {rolePlay && (
              <Row
                to={`/app/work/roleplay/${rolePlay.slug}`}
                title={`Role-play: ${rolePlay.title}`}
                body={`${rolePlay.setting} · ${rolePlay.level}${rolePlay.track === profile.track ? ` · for ${trackName}` : ''}`}
                cta="Practise"
                mark={<span className="h-4 w-4 rounded-full bg-blue" />}
              />
            )}
            {guide && (
              <Row
                to={`/app/hub/${guide.slug}`}
                title={`Hub: ${guide.title}`}
                body={guide.summary}
                cta="Read"
                mark={<span className="h-0 w-0 border-x-[9px] border-b-[15px] border-x-transparent border-b-yellow" />}
              />
            )}
          </ul>
        </section>

        {/* Daily goal */}
        <section aria-labelledby="goal-title" className="card flex flex-col items-center gap-4 p-6 text-center">
          <h2 id="goal-title" className="eyebrow">
            Daily goal
          </h2>
          <GoalRing value={todayXp} goal={goalXp} />
          <div>
            <p className="display text-3xl font-semibold tabular-nums">
              {todayXp}
              <span className="text-lg text-muted"> / {goalXp} XP</span>
            </p>
            <p className="mt-1 text-sm text-ink-2">{todayXp >= goalXp ? 'Goal reached. Sehr gut!' : `About ${profile.minutes} minutes: one lesson and your reviews.`}</p>
          </div>
        </section>

        {/* Route */}
        <section aria-labelledby="route-title" className="card p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="route-title" className="display text-xl font-semibold">
              Your route
            </h2>
            <Link to="/app/course" className="text-sm font-semibold text-blue underline-offset-4 hover:underline">
              Open course
            </Link>
          </div>
          <p className="mt-1 text-sm text-ink-2">
            Goal: {profile.goal} · {levelInfo(profile.goal).name}
          </p>
          <div className="mt-4">
            <RouteProgress progress={progress} start={profile.start} />
          </div>
        </section>

        {/* Countdown or destination */}
        <section aria-labelledby="move-title" className="card relative overflow-hidden p-6">
          <div aria-hidden="true" className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-blue opacity-90" />
          <div aria-hidden="true" className="absolute bottom-10 right-16 h-10 w-10 bg-yellow" />
          <h2 id="move-title" className="eyebrow relative">
            {country === 'CH' ? 'Switzerland' : 'Germany'}
          </h2>
          {moveDays !== null && moveDays >= 0 ? (
            <>
              <p className="display relative mt-3 text-5xl font-semibold tabular-nums">{moveDays}</p>
              <p className="relative text-ink-2">{moveDays === 1 ? 'day' : 'days'} until your move</p>
            </>
          ) : moveDays !== null ? (
            <p className="display relative mt-3 text-2xl font-semibold">Willkommen! You’ve arrived.</p>
          ) : (
            <p className="relative mt-3 max-w-[14rem] text-ink-2">Add your move date in Settings to see a countdown.</p>
          )}
          <Link to="/app/hub/checklist" className="btn btn-ghost relative mt-5 bg-surface">
            Moving checklist
          </Link>
        </section>

        {/* Word of the day */}
        {wotd && (
          <section aria-labelledby="wotd-title" className="card p-6 lg:col-span-3">
            <div className="flex flex-col gap-5 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <h2 id="wotd-title" className="eyebrow">
                  Word of the day · {wotd.deck.title}
                </h2>
                <p lang="de" className="display mt-2 text-3xl font-semibold md:text-4xl">
                  <Noun de={wotd.word.de} gender={wotd.word.gender} />
                </p>
                <p className="mt-1 text-lg text-ink-2">
                  {wotd.word.en}
                  {wotd.word.plural && wotd.word.plural !== '—' ? <span className="text-sm text-muted"> · plural: {wotd.word.plural}</span> : null}
                </p>
                {wotd.word.example && (
                  <p className="mt-3 text-sm text-ink-2">
                    <span lang="de" className="font-semibold text-ink">
                      {wotd.word.example.de}
                    </span>{' '}
                    · {wotd.word.example.en}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Speak text={wotd.word.gender ? `${wotd.word.gender} ${wotd.word.de}` : wotd.word.de} size="lg" />
                <Link to={`/app/words/${wotd.deck.slug}`} className="btn btn-ghost">
                  Open deck
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
