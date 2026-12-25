import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { dueCards } from '@/lib/srs'
import { streak, useStore } from '@/lib/store'
import { Logo } from './Art'
import { ThemeToggle } from './ThemeToggle'

export type NavKey = 'today' | 'course' | 'review' | 'words' | 'work' | 'exams' | 'hub' | 'tools' | 'settings'

interface NavItem {
  key: NavKey
  to: string
  label: string
  end?: boolean
}

export const NAV: NavItem[] = [
  { key: 'today', to: '/app', label: 'Today', end: true },
  { key: 'course', to: '/app/course', label: 'Course' },
  { key: 'review', to: '/app/review', label: 'Review' },
  { key: 'words', to: '/app/words', label: 'Words' },
  { key: 'work', to: '/app/work', label: 'Work studio' },
  { key: 'exams', to: '/app/exams', label: 'Exams' },
  { key: 'hub', to: '/app/hub', label: 'Germany hub' },
  { key: 'tools', to: '/app/tools', label: 'Tools' },
  { key: 'settings', to: '/app/settings', label: 'Settings' },
]

const TABS: NavKey[] = ['today', 'course', 'review', 'hub']

/** Small geometric icons, one per section. */
export function NavIcon({ name, className = '' }: { name: NavKey | 'more'; className?: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const icons: Record<NavKey | 'more', ReactNode> = {
    today: (
      <>
        <circle cx="12" cy="12" r="8" {...p} />
        <path d="M12 7v5l3 2" {...p} />
      </>
    ),
    course: <path d="M4 18L9 6l5 9 2-4 4 7z" {...p} />,
    review: (
      <>
        <rect x="4" y="6" width="12" height="13" rx="2" {...p} />
        <path d="M8 3h10a2 2 0 0 1 2 2v12" {...p} />
      </>
    ),
    words: (
      <>
        <path d="M5 19L10 5l5 14M7 14h6" {...p} />
        <circle cx="18.5" cy="16.5" r="2.5" {...p} />
      </>
    ),
    work: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" {...p} />
        <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" {...p} />
      </>
    ),
    exams: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" {...p} />
        <path d="M9 8h6M9 12h6M9 16l1.5 1.5L14 14" {...p} />
      </>
    ),
    hub: (
      <>
        <circle cx="12" cy="12" r="9" {...p} />
        <path d="M14.5 9.5l-1.5 3.5-3.5 1.5 1.5-3.5z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </>
    ),
    tools: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="1.5" {...p} />
        <circle cx="16.5" cy="7.5" r="3.5" {...p} />
        <path d="M7.5 14l3.5 6H4z" {...p} />
        <rect x="13" y="13" width="7" height="7" rx="1.5" {...p} />
      </>
    ),
    settings: (
      <>
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" {...p} />
        <circle cx="16" cy="7" r="2" {...p} />
        <circle cx="10" cy="17" r="2" {...p} />
      </>
    ),
    more: (
      <>
        <circle cx="6" cy="12" r="1.6" fill="currentColor" />
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        <circle cx="18" cy="12" r="1.6" fill="currentColor" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className={className}>
      {icons[name]}
    </svg>
  )
}

function useDue(): number {
  return useStore((s) => dueCards(s.cards).length)
}

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-full" aria-label="Kommpass home">
      <Logo size={34} />
      <span className="display text-xl font-semibold tracking-tight">Kommpass</span>
    </Link>
  )
}

function StatsPanel() {
  const days = useStore((s) => s.days)
  const xp = useStore((s) => s.xp)
  const n = streak(days)
  return (
    <div className="card grid grid-cols-2 gap-3 p-4">
      <div>
        <p className="eyebrow">Streak</p>
        <p className="display mt-1 flex items-center gap-2 text-2xl font-semibold">
          <span aria-hidden="true" className={`inline-block h-3 w-3 rounded-full ${n > 0 ? 'bg-red' : 'bg-surface-2'}`} />
          {n} <span className="text-sm font-medium text-muted">{n === 1 ? 'day' : 'days'}</span>
        </p>
      </div>
      <div>
        <p className="eyebrow">XP</p>
        <p className="display mt-1 flex items-center gap-2 text-2xl font-semibold">
          <span aria-hidden="true" className="inline-block h-3 w-3 bg-yellow" />
          {xp}
        </p>
      </div>
    </div>
  )
}

function Badge({ n, label }: { n: number; label: string }) {
  if (n <= 0) return null
  return (
    <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-red px-1.5 text-xs font-bold text-on-accent" aria-label={label}>
      {n > 99 ? '99+' : n}
    </span>
  )
}

function Rail() {
  const due = useDue()
  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col gap-6 border-r border-line px-5 py-6 lg:flex">
      <div className="flex items-center justify-between">
        <Wordmark />
        <ThemeToggle />
      </div>
      <nav aria-label="Primary" className="flex-1 overflow-y-auto scrollbar-none">
        <ul className="flex flex-col gap-1">
          {NAV.map((item) => (
            <li key={item.key}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2 font-medium transition ${isActive ? 'bg-ink text-bg' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`
                }
              >
                <NavIcon name={item.key} />
                <span>{item.label}</span>
                {item.key === 'review' && <Badge n={due} label={`${due} cards due`} />}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <StatsPanel />
    </aside>
  )
}

function TopBar() {
  const days = useStore((s) => s.days)
  const n = streak(days)
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur-md lg:hidden">
      <Wordmark />
      <div className="flex items-center gap-2">
        <span className="chip" aria-label={`Streak: ${n} ${n === 1 ? 'day' : 'days'}`}>
          <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-full ${n > 0 ? 'bg-red' : 'bg-surface-2'}`} />
          {n}
        </span>
        <ThemeToggle />
      </div>
    </header>
  )
}

function TabBar({ onMore, moreOpen }: { onMore: () => void; moreOpen: boolean }) {
  const due = useDue()
  const { pathname } = useLocation()
  const inMore = NAV.filter((i) => !TABS.includes(i.key)).some((i) => pathname.startsWith(i.to))
  return (
    <nav aria-label="Primary" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/92 backdrop-blur-md lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {TABS.map((key) => {
          const item = NAV.find((i) => i.key === key)!
          return (
            <li key={key}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => `relative flex h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold ${isActive ? 'text-ink' : 'text-muted'}`}
              >
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="tab-dot" className="absolute top-0 h-1 w-8 rounded-b-full bg-red" />}
                    <span className="relative">
                      <NavIcon name={key} />
                      {key === 'review' && due > 0 && (
                        <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-red px-1 text-center text-[0.6rem] leading-4 text-on-accent" aria-label={`${due} cards due`}>
                          {due > 99 ? '99+' : due}
                        </span>
                      )}
                    </span>
                    {key === 'hub' ? 'Hub' : item.label}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
        <li>
          <button
            type="button"
            onClick={onMore}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            className={`relative flex h-16 w-full flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold ${inMore || moreOpen ? 'text-ink' : 'text-muted'}`}
          >
            {inMore && <span className="absolute top-0 h-1 w-8 rounded-b-full bg-red" />}
            <NavIcon name="more" />
            More
          </button>
        </li>
      </ul>
    </nav>
  )
}

function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('a,button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && ref.current) {
        const els = [...ref.current.querySelectorAll<HTMLElement>('a,button')]
        const first = els[0]
        const last = els[els.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onClose])
  const items = NAV.filter((i) => !TABS.includes(i.key))
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            className="absolute inset-0 bg-[#0d0e11]/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label="More sections"
            className="pb-safe absolute inset-x-0 bottom-0 rounded-t-[1.75rem] border-t border-line bg-surface p-5"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-surface-2" aria-hidden="true" />
            <ul className="grid grid-cols-2 gap-3">
              {items.map((item, i) => (
                <li key={item.key}>
                  <NavLink
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) => `flex min-h-20 flex-col justify-between rounded-2xl border p-4 font-semibold transition ${isActive ? 'border-ink bg-ink text-bg' : 'border-line hover:bg-surface-2'}`}
                  >
                    <span className="flex items-center justify-between">
                      <NavIcon name={item.key} />
                      <span aria-hidden="true" className={`block h-2.5 w-2.5 ${['rounded-full bg-red', 'bg-yellow', 'rounded-full bg-blue', 'bg-green', 'rounded-full bg-yellow'][i % 5]}`} />
                    </span>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-ghost mt-4 w-full" onClick={onClose}>
              Close
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/** Section key for page transitions: /app/words/x and /app/words share one key, so nested routes don't remount. */
function sectionOf(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean)
  return parts.slice(0, parts[1] === 'lesson' ? 3 : 2).join('/')
}

export function AppShell() {
  const { pathname } = useLocation()
  const [more, setMore] = useState(false)
  const closeMore = useCallback(() => setMore(false), [])
  const openMore = useCallback(() => setMore(true), [])
  useEffect(() => setMore(false), [pathname])
  const section = sectionOf(pathname)
  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Rail />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 outline-none sm:px-6 md:pt-10 lg:px-10 lg:pb-16">
          <motion.div key={section} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
      <TabBar onMore={openMore} moreOpen={more} />
      <MoreSheet open={more} onClose={closeMore} />
    </div>
  )
}
