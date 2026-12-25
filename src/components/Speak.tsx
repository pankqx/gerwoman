import { useEffect, useState } from 'react'
import { onVoicesChanged, speak, ttsSupport, type TtsSupport } from '@/lib/speech'
import { load } from '@/lib/store'

/** Plays German text through the device's German voice. Disabled (with a reason) when the device has none. */
export function Speak({ text, label, size = 'md' }: { text: string; label?: string; size?: 'sm' | 'md' | 'lg' }) {
  const [support, setSupport] = useState<TtsSupport>(() => ttsSupport())
  const [playing, setPlaying] = useState(false)
  useEffect(() => onVoicesChanged(() => setSupport(ttsSupport())), [])
  const dim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10'
  const disabled = support !== 'ready'
  return (
    <button
      type="button"
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full border border-line transition hover:bg-surface-2 disabled:opacity-40 ${playing ? 'bg-yellow text-[#16140f]' : ''}`}
      aria-label={label ?? `Listen: ${text}`}
      title={disabled ? 'No German voice on this device. Add one in your phone or computer settings (Text-to-speech, German).' : 'Listen'}
      disabled={disabled}
      onClick={async () => {
        setPlaying(true)
        await speak(text, load().settings.rate)
        setPlaying(false)
      }}
    >
      <svg viewBox="0 0 24 24" width={size === 'lg' ? 26 : 18} height={size === 'lg' ? 26 : 18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
        <path d="M16 9a4 4 0 0 1 0 6" />
        {playing && <path d="M19 6a8 8 0 0 1 0 12" />}
      </svg>
    </button>
  )
}
