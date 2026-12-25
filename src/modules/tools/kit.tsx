/**
 * Small shared building blocks for the feature pages (words, work, exams, hub, tools).
 * Kept here so every page looks and behaves the same.
 */
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Bauhaus, hashSeed } from '@/components/Art'
import { listenOnce, recognitionSupported } from '@/lib/speech'
import { speechMatch } from '@/lib/match'

export const trackLabels: Record<string, string> = {
  it: 'IT',
  nursing: 'Nursing & care',
  engineering: 'Engineering',
  hospitality: 'Hospitality',
  office: 'Office',
  student: 'Student',
  other: 'General',
  general: 'General',
  all: 'All tracks',
  daily: 'Daily life',
  bureaucracy: 'Paperwork',
  swiss: 'Switzerland',
}
export const trackLabel = (t: string) => trackLabels[t] ?? t.charAt(0).toUpperCase() + t.slice(1)

export const countryLabel = { DE: 'Germany', CH: 'Switzerland', both: 'DE + CH' } as const

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-full pr-3 text-sm font-semibold text-ink-2 hover:text-ink">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {children}
    </Link>
  )
}

export function ArtTile({ slug, className = '' }: { slug: string; className?: string }) {
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <Bauhaus seed={hashSeed(slug)} className="h-full w-full" />
    </div>
  )
}

export function Appear({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reduce ? 0 : delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

export interface TabDef<K extends string> {
  key: K
  label: string
  disabled?: boolean
}

/** Accessible tabs: arrow keys move between tabs, Home/End jump. */
export function Tabs<K extends string>({ tabs, active, onChange, label, idBase }: { tabs: TabDef<K>[]; active: K; onChange: (k: K) => void; label: string; idBase: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const enabled = tabs.filter((t) => !t.disabled)
  const onKey = (e: KeyboardEvent) => {
    const i = enabled.findIndex((t) => t.key === active)
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % enabled.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + enabled.length) % enabled.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = enabled.length - 1
    if (next < 0) return
    e.preventDefault()
    const k = enabled[next]!.key
    onChange(k)
    refs.current[tabs.findIndex((t) => t.key === k)]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} className="scrollbar-none -mx-1 mb-6 flex gap-1 overflow-x-auto px-1" onKeyDown={onKey}>
      {tabs.map((t, i) => {
        const on = t.key === active
        return (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            type="button"
            id={`${idBase}-tab-${t.key}`}
            aria-selected={on}
            aria-controls={`${idBase}-panel-${t.key}`}
            tabIndex={on ? 0 : -1}
            disabled={t.disabled}
            onClick={() => onChange(t.key)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition ${on ? 'bg-ink text-bg' : 'text-ink-2 hover:bg-surface-2'} disabled:opacity-40`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

export function TabPanel({ idBase, k, children }: { idBase: string; k: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`${idBase}-panel-${k}`} aria-labelledby={`${idBase}-tab-${k}`} tabIndex={0} className="focus-visible:outline-none">
      {children}
    </div>
  )
}

export function ProgressRing({ value, size = 64, stroke = 7, label, color = 'var(--red)' }: { value: number; size?: number; stroke?: number; label: string; color?: string }) {
  const v = Math.max(0, Math.min(1, value))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - v)} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
      </svg>
      <span className="display absolute text-sm font-semibold" aria-hidden="true">
        {Math.round(v * 100)}%
      </span>
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <svg viewBox="0 0 60 40" width="72" height="48" aria-hidden="true">
        <circle cx="14" cy="24" r="12" fill="var(--yellow)" />
        <rect x="28" y="12" width="22" height="22" fill="var(--blue)" />
        <polygon points="40,4 58,36 22,36" fill="var(--red)" opacity="0.85" />
      </svg>
      <p className="display text-xl font-semibold">{title}</p>
      {children && <div className="max-w-md text-ink-2">{children}</div>}
    </div>
  )
}

export function NotFound({ what, back, backLabel }: { what: string; back: string; backLabel: string }) {
  return (
    <div>
      <BackLink to={back}>{backLabel}</BackLink>
      <EmptyState title={`We couldn't find that ${what}`}>
        <p>It may have been renamed. Pick another one from the list.</p>
      </EmptyState>
    </div>
  )
}

export function ScoreBadge({ score }: { score: number | undefined }) {
  if (score === undefined) return null
  return <span className="chip" aria-label={`Best score ${Math.round(score * 100)} percent`}>Best {Math.round(score * 100)}%</span>
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

/** "Say it" practice: one attempt with browser speech recognition, scored honestly against a target. */
export function SayIt({ target, lang = 'de-DE' }: { target: string; lang?: string }) {
  const [state, setState] = useState<'idle' | 'listening' | 'done'>('idle')
  const [msg, setMsg] = useState('')
  const [heard, setHeard] = useState('')
  const [tone, setTone] = useState<'good' | 'close' | 'bad' | 'info'>('info')
  const id = useId()
  const supported = recognitionSupported()

  if (!supported)
    return (
      <p className="text-sm text-muted">
        Speech recognition isn't available in this browser, so we can't score your speaking here. Say it aloud and compare with the model answer, or open Kommpass in Chrome or Edge to get feedback.
      </p>
    )

  const start = async () => {
    setState('listening')
    setMsg('Listening… speak now.')
    setHeard('')
    const r = await listenOnce(lang)
    setState('done')
    if (!r.ok) {
      setTone('info')
      setMsg(
        r.reason === 'denied'
          ? 'Microphone access was blocked. Allow the microphone for this site in your browser settings, then try again.'
          : r.reason === 'no-speech'
            ? "We didn't hear anything. Move closer to the microphone and try again."
            : r.reason === 'unsupported'
              ? "Speech recognition isn't available in this browser."
              : 'Something went wrong with speech recognition. Please try again.',
      )
      return
    }
    setHeard(r.transcript)
    const m = speechMatch(r.transcript, target)
    setTone(m.level === 'match' ? 'good' : m.level === 'close' ? 'close' : 'bad')
    setMsg(m.level === 'match' ? 'Sehr gut! That matches.' : m.level === 'close' ? 'Close. Listen to the model once more and repeat.' : "That sounded different. Try slower, one phrase at a time.")
  }

  const toneClass = tone === 'good' ? 'text-[color-mix(in_oklab,var(--green)_72%,var(--ink))]' : tone === 'close' ? 'text-[color-mix(in_oklab,var(--das)_72%,var(--ink))]' : tone === 'bad' ? 'text-[color-mix(in_oklab,var(--red)_72%,var(--ink))]' : 'text-ink-2'
  return (
    <div className="flex flex-col gap-2">
      <button type="button" className={`btn ${state === 'listening' ? 'btn-red' : 'btn-ghost'} self-start`} onClick={start} disabled={state === 'listening'} aria-describedby={`${id}-msg`}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
        {state === 'listening' ? 'Listening…' : state === 'done' ? 'Try again' : 'Say it'}
      </button>
      <div id={`${id}-msg`} aria-live="polite" className="text-sm">
        {msg && <p className={toneClass}>{msg}</p>}
        {heard && (
          <p className="mt-1 text-muted">
            We heard: <span lang="de" className="text-ink">“{heard}”</span>
          </p>
        )}
      </div>
    </div>
  )
}

/** Feedback line shown after an answer; announced to screen readers. */
export function Feedback({ ok, children }: { ok: boolean | null; children?: ReactNode }) {
  return (
    <div aria-live="polite" className="min-h-6">
      {ok !== null && (
        <div className={`k-pop mt-4 rounded-2xl border px-4 py-3 ${ok ? 'border-green/40 bg-green/10' : 'border-red/40 bg-red/10'}`}>
          <p className={`font-semibold ${ok ? 'text-[color-mix(in_oklab,var(--green)_72%,var(--ink))]' : 'text-[color-mix(in_oklab,var(--red)_72%,var(--ink))]'}`}>{ok ? 'Richtig!' : 'Not quite.'}</p>
          {children && <div className="mt-1 text-ink-2">{children}</div>}
        </div>
      )}
    </div>
  )
}

export function ResultScreen({ score, title, detail, children }: { score: number; title: string; detail: string; children?: ReactNode }) {
  const pct = Math.round(score * 100)
  const line = pct >= 90 ? 'Ausgezeichnet!' : pct >= 70 ? 'Sehr gut!' : pct >= 50 ? 'Gut gemacht!' : 'Weiter so!'
  return (
    <Appear>
      <section className="card overflow-hidden" aria-labelledby="result-title">
        <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
          <ProgressRing value={score} size={120} stroke={11} label={`Score ${pct} percent`} color={pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)'} />
          <p className="eyebrow">{line}</p>
          <h2 id="result-title" className="display text-3xl font-semibold">
            {title}
          </h2>
          <p className="max-w-md text-ink-2">{detail}</p>
        </div>
        {children && <div className="border-t border-line px-6 py-6">{children}</div>}
      </section>
    </Appear>
  )
}
