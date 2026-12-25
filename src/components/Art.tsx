/** Bauhaus-style geometric compositions: circle, square, triangle in the three primaries. Decorative only. */
export function Bauhaus({ seed = 0, className = '' }: { seed?: number; className?: string }) {
  const variants = [
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--blue)" />
      <circle cx="62" cy="40" r="30" fill="var(--yellow)" />
      <polygon points="0,100 50,40 100,100" fill="var(--red)" />
    </>,
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--surface-2)" />
      <rect x="10" y="10" width="45" height="45" fill="var(--red)" />
      <circle cx="65" cy="65" r="28" fill="var(--blue)" />
      <rect x="40" y="0" width="6" height="100" fill="var(--ink)" />
    </>,
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--yellow)" />
      <path d="M0 100 A100 100 0 0 1 100 0 L100 100 Z" fill="var(--red)" />
      <circle cx="30" cy="30" r="16" fill="var(--ink)" />
    </>,
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--red)" />
      <polygon points="50,8 92,92 8,92" fill="var(--yellow)" />
      <circle cx="50" cy="64" r="16" fill="var(--blue)" />
    </>,
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--ink)" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="var(--yellow)" strokeWidth="10" />
      <rect x="44" y="0" width="12" height="100" fill="var(--red)" />
    </>,
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--green)" />
      <rect x="0" y="50" width="100" height="50" fill="var(--blue)" />
      <circle cx="50" cy="50" r="26" fill="var(--yellow)" />
    </>,
  ]
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {variants[Math.abs(seed) % variants.length]}
    </svg>
  )
}

/** Kommpass mark: a compass rose built from the three Bauhaus shapes. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="var(--ink)" />
      <polygon points="20,4 25,20 20,36 15,20" fill="var(--yellow)" />
      <polygon points="20,4 25,20 15,20" fill="var(--red)" />
      <circle cx="20" cy="20" r="3.2" fill="var(--blue)" />
    </svg>
  )
}

export function hashSeed(s: string): number {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0
  return Math.abs(h)
}
