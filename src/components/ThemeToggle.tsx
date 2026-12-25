import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import { resolvedTheme, setTheme } from '@/lib/theme'

/** Flips between light and dark. (System is chosen in Settings.) */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const choice = useStore((s) => s.settings.theme)
  const [system, setSystem] = useState(() => resolvedTheme('system'))
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    const on = () => setSystem(mq.matches ? 'dark' : 'light')
    mq?.addEventListener('change', on)
    return () => mq?.removeEventListener('change', on)
  }, [])
  const current = choice === 'system' ? system : choice
  const next = current === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-line transition hover:bg-surface-2 ${className}`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        {current === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="5" fill="var(--yellow)" />
            <g stroke="var(--yellow)" strokeWidth="2" strokeLinecap="round">
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </g>
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="var(--ink)" />
        )}
      </svg>
    </button>
  )
}
