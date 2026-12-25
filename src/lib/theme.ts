import { load, subscribe, update } from './store'

export type ThemeChoice = 'system' | 'light' | 'dark'

export function resolvedTheme(choice: ThemeChoice = load().settings.theme): 'light' | 'dark' {
  if (choice === 'light' || choice === 'dark') return choice
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Mirrors the inline script in index.html, which sets the theme before first paint. */
export function applyTheme() {
  const t = resolvedTheme()
  const root = document.documentElement
  if (root.getAttribute('data-theme') !== t) root.setAttribute('data-theme', t)
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', t === 'dark' ? '#0d0e11' : '#efeae0'))
}

export function setTheme(theme: ThemeChoice) {
  update((s) => ({ ...s, settings: { ...s.settings, theme } }))
}

export function watchTheme() {
  subscribe(applyTheme)
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', applyTheme)
}
