import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Bauhaus, Logo } from '@/components/Art'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useStore } from '@/lib/store'

/** Counts shown on the landing page, read from the real content files (loaded after first paint). */
interface Counts {
  lessons: number
  phrases: number
  words: number
  decks: number
  rolePlays: number
  guides: number
  examSets: number
}

function useCounts(): Counts | null {
  const [counts, setCounts] = useState<Counts | null>(null)
  useEffect(() => {
    let live = true
    Promise.all([import('@/content/course'), import('@/content/vocab'), import('@/content/work'), import('@/content/hub'), import('@/content/exams')])
      .then(([course, vocab, work, hub, exams]) => {
        if (!live) return
        setCounts({
          lessons: course.allLessons.length,
          phrases: course.allLessons.reduce((n, l) => n + l.phrases.length, 0),
          words: vocab.decks.reduce((n, d) => n + d.words.length, 0),
          decks: vocab.decks.length,
          rolePlays: work.rolePlays.length,
          guides: hub.guides.length,
          examSets: exams.examSets.length,
        })
      })
      .catch(() => {
        /* numbers are decoration; the page works without them */
      })
    return () => {
      live = false
    }
  }, [])
  return counts
}

const STATIONS = [
  { id: 'A1', name: 'Arrive', x: 190, y: 384, lx: 149, ly: 406, color: 'var(--yellow)' },
  { id: 'A2', name: 'Settle in', x: 250, y: 290, lx: 274, ly: 277, color: 'var(--red)' },
  { id: 'B1', name: 'Work', x: 290, y: 210, lx: 180, ly: 197, color: 'var(--blue)' },
  { id: 'B2', name: 'Thrive', x: 400, y: 170, lx: 359, ly: 194, color: 'var(--green)' },
] as const

/** Hero art: a Bauhaus composition with a metro-style route from India to Germany / Switzerland. */
function RouteArt() {
  const reduce = useReducedMotion()
  const draw = reduce ? { pathLength: 1 } : { pathLength: [0, 1] }
  return (
    <svg viewBox="0 0 480 480" className="h-full w-full" role="img" aria-label="A route from India to Germany and Switzerland with four stations: A1 Arrive, A2 Settle in, B1 Work, B2 Thrive">
      <circle cx="240" cy="240" r="228" fill="none" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="2 10" className={reduce ? '' : 'k-spin-slow'} style={{ transformOrigin: '240px 240px' }} />
      <motion.rect x="250" y="34" width="196" height="196" rx="6" fill="var(--blue)" initial={reduce ? false : { opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }} />
      <motion.circle cx="150" cy="330" r="112" fill="var(--yellow)" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: [0.2, 0.9, 0.3, 1.2] }} style={{ transformOrigin: '150px 330px' }} />
      <motion.polygon points="300,456 462,456 381,300" fill="var(--red)" initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }} />
      <rect x="40" y="52" width="16" height="150" fill="var(--ink)" />
      <circle cx="98" cy="96" r="22" fill="none" stroke="var(--ink)" strokeWidth="6" />

      {/* the route */}
      <path d="M84 384 H190 L250 324 V250 L330 170 H400" fill="none" stroke="var(--surface)" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <motion.path
        d="M84 384 H190 L250 324 V250 L330 170 H400"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={draw}
        transition={{ duration: 2.2, ease: 'easeInOut', delay: 0.5 }}
      />
      <g>
        <circle cx="84" cy="384" r="14" fill="var(--ink)" />
        <text x="84" y="426" textAnchor="middle" className="display" fontSize="17" fontWeight="600" fill="var(--ink)">
          Indien
        </text>
      </g>
      {STATIONS.map((s, i) => (
        <motion.g
          key={s.id}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.9 + i * 0.45, type: 'spring', stiffness: 320, damping: 18 }}
          style={{ transformOrigin: `${s.x}px ${s.y}px` }}
        >
          <circle cx={s.x} cy={s.y} r="17" fill="var(--surface)" stroke="var(--ink)" strokeWidth="6" />
          <circle cx={s.x} cy={s.y} r="7" fill={s.color} />
          <rect x={s.lx} y={s.ly} width="84" height="26" rx="13" fill="var(--ink)" />
          <text x={s.lx + 42} y={s.ly + 18} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--bg)" className="display">
            {s.id} · {s.name}
          </text>
        </motion.g>
      ))}
      <text x="348" y="112" textAnchor="middle" className="display" fontSize="22" fontWeight="600" fill="var(--on-accent)">
        DE · CH
      </text>
    </svg>
  )
}

const HINTS = [
  { hi: 'नमस्ते', de: 'Guten Tag', en: 'Hello' },
  { hi: 'धन्यवाद', de: 'Danke schön', en: 'Thank you' },
  { hi: 'कृपया', de: 'Bitte', en: 'Please' },
  { hi: 'काम', de: 'die Arbeit', en: 'work' },
]

function HintTicker() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce) return
    const t = window.setInterval(() => setI((n) => (n + 1) % HINTS.length), 2600)
    return () => window.clearInterval(t)
  }, [reduce])
  const h = HINTS[i]!
  return (
    <div className="card inline-flex items-center gap-3 px-4 py-3" aria-label="Example of a Hindi hint">
      <span className="eyebrow">Hindi hint</span>
      <motion.span key={i} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 font-semibold">
        <span lang="hi">{h.hi}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        <span lang="de">{h.de}</span>
        <span className="text-sm font-normal text-muted">({h.en})</span>
      </motion.span>
    </div>
  )
}

function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay, ease: 'easeOut' }}>
      {children}
    </motion.div>
  )
}

const AUDIENCE = [
  { title: 'IT & software', body: 'Stand-ups, tickets, code reviews and the interview with HR, in German.', seed: 0 },
  { title: 'Nursing & care', body: 'Patients, handovers, the ward and the language path towards recognition.', seed: 3 },
  { title: 'Engineering', body: 'Safety briefings, drawings, suppliers and the shop floor.', seed: 1 },
  { title: 'Hospitality & chefs', body: 'Guests, orders, allergies and the kitchen rush.', seed: 2 },
  { title: 'Students & Ausbildung', body: 'Lectures, the Ausländerbehörde, part-time jobs and your first flat.', seed: 5 },
]

const FEATURES = [
  { title: 'A course from A1 to B2', body: 'Short lessons with phrases, grammar you can see, and practice that checks you. Arrive → Settle in → Work → Thrive.', mark: 'circle', color: 'bg-yellow' },
  { title: 'Job German studio', body: 'Role-play interviews and workplace moments, fill-in email templates and model interview answers for your field.', mark: 'square', color: 'bg-red' },
  { title: 'Exam-style practice', body: 'Reading, listening, writing and speaking tasks in the style of Goethe, telc and ÖSD exams.', mark: 'triangle', color: 'border-b-blue' },
  { title: 'Germany & Switzerland hub', body: 'Visas, Anmeldung, insurance, banking, flats and work culture, each guide with official sources and a checked date.', mark: 'square', color: 'bg-blue' },
  { title: 'Speak from day one', body: 'Hear every phrase in your browser’s German voice and practise saying it. We tell you honestly when your device can’t.', mark: 'circle', color: 'bg-red' },
  { title: 'Hindi hints', body: 'Short Hindi notes next to tricky ideas, for when English isn’t the quickest way in. Turn them on or off.', mark: 'triangle', color: 'border-b-yellow' },
]

function Mark({ mark, color }: { mark: string; color: string }) {
  if (mark === 'triangle') return <span aria-hidden="true" className={`block h-0 w-0 border-x-[14px] border-b-[24px] border-x-transparent ${color}`} />
  return <span aria-hidden="true" className={`block h-6 w-6 ${mark === 'circle' ? 'rounded-full' : ''} ${color}`} />
}

function Stat({ n, label }: { n: number | undefined; label: string }) {
  return (
    <div>
      <p className="display text-3xl font-semibold tabular-nums md:text-4xl">{n === undefined ? <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-surface-2 align-middle" /> : n}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  )
}

export function Landing() {
  const counts = useCounts()
  const hasProfile = useStore((s) => s.profile !== null)
  const reduce = useReducedMotion()
  const primary = hasProfile ? { to: '/app', label: 'Continue learning' } : { to: '/start', label: 'Start free' }

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Kommpass home">
          <Logo size={36} />
          <span className="display text-xl font-semibold tracking-tight">Kommpass</span>
        </Link>
        <nav aria-label="Site" className="flex items-center gap-2">
          <Link to="/app/hub" className="hidden min-h-11 items-center rounded-full px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink sm:inline-flex">
            Germany hub
          </Link>
          <ThemeToggle />
          <Link to={primary.to} className="btn btn-primary hidden sm:inline-flex">
            {primary.label}
          </Link>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 sm:px-8 md:pt-12 lg:grid-cols-[1.1fr_1fr] lg:gap-6">
          <div>
            <motion.p className="eyebrow" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
              German for work in Germany &amp; Switzerland
            </motion.p>
            <motion.h1
              className="display mt-4 text-[3.1rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.4rem]"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              Your German.
              <br />
              Your way to <span className="relative isolate inline-block">Germany.<span aria-hidden="true" className="absolute -bottom-1 left-0 -z-10 h-4 w-full bg-yellow md:h-5" /></span>
            </motion.h1>
            <motion.p
              className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
            >
              Kommpass takes you from your first „Guten Tag“ to confident German at work: the course, the job interviews, the exams and the paperwork. Made for Indians moving to Germany and Switzerland.
            </motion.p>
            <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.22 }}>
              <Link to={primary.to} className="btn btn-red min-h-14 px-7 text-base">
                {primary.label}
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <Link to="/app/hub" className="btn btn-ghost min-h-14 px-7 text-base">
                Explore the Germany hub
              </Link>
            </motion.div>
            <div className="mt-8">
              <HintTicker />
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
            <RouteArt />
          </div>
        </section>

        {/* Numbers from the real content */}
        <section aria-label="What Kommpass contains" className="border-y border-line bg-surface">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-10 sm:px-8 md:grid-cols-5">
            <Stat n={counts?.lessons} label="lessons, A1 to B2" />
            <Stat n={counts?.phrases} label="phrases with audio" />
            <Stat n={counts?.words} label={`words in ${counts?.decks ?? '…'} decks`} />
            <Stat n={counts?.rolePlays} label="work role-plays" />
            <Stat n={counts?.guides} label="hub guides with sources" />
          </div>
        </section>

        {/* Who it's for */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <Reveal>
            <p className="eyebrow">Who it’s for</p>
            <h2 className="display mt-3 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">Whatever brings you to Germany, the German you need for it.</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {AUDIENCE.map((a, i) => (
              <Reveal key={a.title} delay={i * 0.06}>
                <article className="card card-hover flex h-full flex-col overflow-hidden">
                  <div className="aspect-[4/3] w-full">
                    <Bauhaus seed={a.seed} className="h-full w-full" />
                  </div>
                  <div className="p-5">
                    <h3 className="display text-lg font-semibold">{a.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">{a.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* What's inside */}
        <section className="bg-surface-2/60">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <Reveal>
              <p className="eyebrow">What’s inside</p>
              <h2 className="display mt-3 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">One place for the language and the move.</h2>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 0.06}>
                  <article className="card h-full p-6">
                    <Mark mark={f.mark} color={f.color} />
                    <h3 className="display mt-5 text-xl font-semibold">{f.title}</h3>
                    <p className="mt-2 leading-relaxed text-ink-2">{f.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <Reveal>
            <p className="eyebrow">How it works</p>
            <h2 className="display mt-3 text-4xl font-semibold leading-tight md:text-5xl">Three steps. Every day.</h2>
          </Reveal>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { t: 'Tell us about your move', b: 'Your field, Germany or Switzerland, the level you need and how many minutes you have. A short placement check finds where to start.' },
              { t: 'Learn a little, daily', b: 'A lesson, your reviews and one useful thing about life in Germany. Ten minutes counts. Your streak and route show the progress.' },
              { t: 'Practise the real thing', b: 'Rehearse the interview, the Anmeldung, the doctor and the exam before they happen, so the day itself feels familiar.' },
            ].map((s, i) => (
              <li key={s.t} className="relative h-full border-t-4 border-ink pt-6">
                <Reveal delay={i * 0.08}>
                  <span className="display text-6xl font-semibold text-ink/15" aria-hidden="true">0{i + 1}</span>
                  <h3 className="display mt-2 text-2xl font-semibold">{s.t}</h3>
                  <p className="mt-3 leading-relaxed text-ink-2">{s.b}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {/* Honest note */}
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Reveal>
            <div className="card grid gap-6 p-7 md:grid-cols-[auto_1fr] md:items-center md:p-10">
              <div className="flex gap-2" aria-hidden="true">
                <span className="block h-10 w-10 rounded-full bg-green" />
                <span className="block h-10 w-10 bg-yellow" />
              </div>
              <div>
                <h2 className="display text-2xl font-semibold">An honest note</h2>
                <p className="mt-2 leading-relaxed text-ink-2">
                  Free while in early access. Your progress stays on your device: no account, no tracking. Practice in the style of Goethe, telc and ÖSD exams; Kommpass is not affiliated with them. Hub guides link to official sources; rules change, so always check them before you act.
                </p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Closing CTA */}
        <section className="relative overflow-hidden bg-ink text-bg">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-red opacity-90" aria-hidden="true" />
          <div className="absolute -bottom-10 right-40 h-28 w-28 bg-yellow" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <p className="display text-5xl font-semibold leading-none md:text-7xl">Komm!</p>
            <p className="mt-4 max-w-lg text-lg opacity-80">Your first lesson takes about ten minutes. Your route to Germany starts with it.</p>
            <Link to={primary.to} className="btn mt-8 min-h-14 bg-bg px-7 text-base text-ink hover:opacity-90">
              {primary.label}
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-2.5">
          <Logo size={24} />
          <span>
            Made by K S Pankaj ·{' '}
            <a href="https://github.com/pankqx" className="font-semibold text-blue underline-offset-4 hover:underline" rel="noopener noreferrer" target="_blank">
              github.com/pankqx
            </a>
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/app/hub" className="hover:text-ink">Germany hub</Link>
          <Link to="/app/course" className="hover:text-ink">Course</Link>
          <Link to="/app/exams" className="hover:text-ink">Exams</Link>
          <Link to="/app/settings" className="hover:text-ink">Your data</Link>
        </nav>
      </footer>
    </div>
  )
}
