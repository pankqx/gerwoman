import type { Gender } from '@/content/types'

/** A noun with its article in the gender colour. The article is always written out, so colour is never the only cue. */
export function Noun({ de, gender, className = '' }: { de: string; gender?: Gender; className?: string }) {
  if (!gender) return <span className={className}>{de}</span>
  return (
    <span className={className}>
      <span className={`gender-${gender} font-semibold`}>{gender}</span> {de}
    </span>
  )
}

export const genderLabel: Record<Gender, string> = { der: 'masculine', die: 'feminine', das: 'neuter' }
