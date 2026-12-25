import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Level } from '@/content/types'
import { levels } from '@/content/course'
import { PageHeader } from '@/components/PageHeader'
import { germanVoice, onVoicesChanged, recognitionSupported, speak, ttsSupport, type TtsSupport } from '@/lib/speech'
import { emptyState, exportJson, importJson, save, today, update, useStore, type Profile } from '@/lib/store'
import { setTheme } from '@/lib/theme'
import { trackOptions } from '@/modules/onboarding/tracks'

function Section({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="card p-5 md:p-7">
      <h2 id={id} className="display text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition disabled:opacity-40 ${checked ? 'bg-green' : 'bg-surface-2'}`}
    >
      <span className={`inline-block h-6 w-6 rounded-full bg-surface shadow transition ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const [draft, setDraft] = useState(profile)
  const [saved, setSaved] = useState(false)
  useEffect(() => setDraft(profile), [profile])
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => {
    setSaved(false)
    setDraft((d) => ({ ...d, [k]: v }))
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const { moveDate, ...rest } = draft
        update((s) => ({ ...s, profile: { ...rest, name: rest.name.trim().slice(0, 60), ...(moveDate ? { moveDate } : {}) } }))
        setSaved(true)
      }}
      className="grid gap-4 sm:grid-cols-2"
    >
      <div>
        <label htmlFor="st-name" className="mb-1.5 block text-sm font-semibold text-ink-2">Name</label>
        <input id="st-name" className="input" value={draft.name} maxLength={60} onChange={(e) => set('name', e.target.value)} />
      </div>
      <div>
        <label htmlFor="st-track" className="mb-1.5 block text-sm font-semibold text-ink-2">Field</label>
        <select id="st-track" className="input" value={draft.track} onChange={(e) => set('track', e.target.value as Profile['track'])}>
          {trackOptions.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="st-country" className="mb-1.5 block text-sm font-semibold text-ink-2">Destination</label>
        <select id="st-country" className="input" value={draft.country} onChange={(e) => set('country', e.target.value as Profile['country'])}>
          <option value="DE">Germany</option>
          <option value="CH">Switzerland</option>
        </select>
      </div>
      <div>
        <label htmlFor="st-goal" className="mb-1.5 block text-sm font-semibold text-ink-2">Goal level</label>
        <select id="st-goal" className="input" value={draft.goal} onChange={(e) => set('goal', e.target.value as Level)}>
          {levels.map((l) => (
            <option key={l.id} value={l.id}>{l.id} · {l.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="st-start" className="mb-1.5 block text-sm font-semibold text-ink-2">Start level</label>
        <select id="st-start" className="input" value={draft.start} onChange={(e) => set('start', e.target.value as Level)}>
          {levels.map((l) => (
            <option key={l.id} value={l.id}>{l.id} · {l.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="st-minutes" className="mb-1.5 block text-sm font-semibold text-ink-2">Minutes per day</label>
        <select id="st-minutes" className="input" value={draft.minutes} onChange={(e) => set('minutes', Number(e.target.value))}>
          {[10, 20, 30, 45, 60].map((m) => (
            <option key={m} value={m}>{m} min</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="st-move" className="mb-1.5 block text-sm font-semibold text-ink-2">Move date (optional)</label>
        <input id="st-move" type="date" className="input" value={draft.moveDate ?? ''} onChange={(e) => set('moveDate', e.target.value || undefined)} />
      </div>
      <div className="flex items-end gap-3 sm:justify-end">
        <p aria-live="polite" className="text-sm font-semibold text-green">{saved ? 'Saved.' : ''}</p>
        <button type="submit" className="btn btn-primary">Save profile</button>
      </div>
    </form>
  )
}

function VoiceSection() {
  const rate = useStore((s) => s.settings.rate)
  const [support, setSupport] = useState<TtsSupport>(() => ttsSupport())
  const [voiceName, setVoiceName] = useState(() => germanVoice()?.name ?? '')
  const [test, setTest] = useState<'idle' | 'playing' | 'failed'>('idle')
  useEffect(
    () =>
      onVoicesChanged(() => {
        setSupport(ttsSupport())
        setVoiceName(germanVoice()?.name ?? '')
      }),
    [],
  )
  const recog = recognitionSupported()
  return (
    <div className="grid gap-6">
      <div className="flex items-start gap-3 rounded-2xl bg-surface-2/70 p-4">
        <span aria-hidden="true" className={`mt-1 block h-3 w-3 shrink-0 rounded-full ${support === 'ready' ? 'bg-green' : 'bg-red'}`} />
        <div className="text-sm">
          {support === 'ready' && (
            <p>
              <strong className="font-semibold">German voice ready</strong>: {voiceName}. Audio is made by your device, so it can sound different on your phone and laptop.
            </p>
          )}
          {support === 'no-german-voice' && (
            <p>
              <strong className="font-semibold">No German voice on this device yet.</strong> Add one in your system settings: on Android, Settings → Text-to-speech → install German; on Windows, Settings → Time &amp; language → Speech; on macOS, System Settings → Accessibility → Spoken content. Then reload Kommpass.
            </p>
          )}
          {support === 'unsupported' && (
            <p>
              <strong className="font-semibold">This browser can’t speak.</strong> Try a current version of Chrome, Edge, Safari or Firefox.
            </p>
          )}
          <p className="mt-2 text-ink-2">
            Pronunciation check: {recog ? 'available in this browser (it uses the browser’s own speech service, which may send audio to it).' : 'not available in this browser; you can still practise aloud and self-check.'}
          </p>
        </div>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="st-rate" className="text-sm font-semibold text-ink-2">Speech speed</label>
          <span className="text-sm tabular-nums text-muted">{rate.toFixed(2)}×</span>
        </div>
        <input
          id="st-rate"
          type="range"
          min={0.5}
          max={1.3}
          step={0.05}
          value={rate}
          className="k-range"
          onChange={(e) => update((s) => ({ ...s, settings: { ...s.settings, rate: Number(e.target.value) } }))}
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>0.5× slower</span>
          <span>1.0× natural</span>
          <span>1.3× faster</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-ghost"
          disabled={support !== 'ready' || test === 'playing'}
          onClick={async () => {
            setTest('playing')
            const ok = await speak('Guten Tag! Willkommen bei Kommpass.', rate)
            setTest(ok ? 'idle' : 'failed')
          }}
        >
          {test === 'playing' ? 'Playing…' : 'Test voice'}
        </button>
        {test === 'failed' && <p className="text-sm text-red" role="alert">The voice didn’t play. Check your device volume and voice settings.</p>}
      </div>
    </div>
  )
}

function DataSection() {
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirming, setConfirming] = useState(false)
  const confirmRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (confirming) confirmRef.current?.focus()
  }, [confirming])

  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kommpass-backup-${today()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage({ ok: true, text: 'Backup downloaded.' })
  }

  return (
    <div className="grid gap-6">
      <p className="text-sm text-ink-2">Everything you do in Kommpass is stored only in this browser. Make a backup to move to another device.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-ghost" onClick={download}>
          Export backup (JSON)
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
          Import backup
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Choose a Kommpass backup file"
          tabIndex={-1}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            if (file.size > 5_000_000) return setMessage({ ok: false, text: 'That file is too large to be a Kommpass backup.' })
            const r = importJson(await file.text())
            setMessage(r.ok ? { ok: true, text: 'Backup restored.' } : { ok: false, text: r.error })
          }}
        />
      </div>
      <p aria-live="polite" className={`text-sm font-semibold ${message?.ok ? 'text-green' : 'text-red'}`}>
        {message?.text ?? ''}
      </p>
      <div className="rounded-2xl border-2 border-dashed border-red/50 p-4">
        {!confirming ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-2">Erase your profile, progress, reviews and settings from this browser.</p>
            <button type="button" className="btn btn-ghost border-red text-red" onClick={() => setConfirming(true)}>
              Erase all data
            </button>
          </div>
        ) : (
          <div role="alertdialog" aria-labelledby="erase-title" aria-describedby="erase-desc" className="flex flex-col gap-3">
            <p id="erase-title" className="font-semibold">Erase everything?</p>
            <p id="erase-desc" className="text-sm text-ink-2">This can’t be undone. Export a backup first if you might want it later.</p>
            <div className="flex flex-wrap gap-3">
              <button
                ref={confirmRef}
                type="button"
                className="btn btn-red"
                onClick={() => {
                  save(emptyState())
                  navigate('/')
                }}
              >
                Yes, erase everything
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>
                Keep my data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function SettingsPage() {
  const profile = useStore((s) => s.profile)
  const theme = useStore((s) => s.settings.theme)
  return (
    <div>
      <PageHeader eyebrow="Settings" title="Make it yours." />
      <div className="grid max-w-3xl gap-5">
        <Section title="Profile" id="s-profile">
          {profile ? (
            <ProfileForm profile={profile} />
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-ink-2">You haven’t set up a profile yet. It takes about two minutes.</p>
              <Link to="/start" className="btn btn-primary">Set up my profile</Link>
            </div>
          )}
        </Section>

        <Section title="Appearance" id="s-theme">
          <div role="radiogroup" aria-label="Theme" className="inline-grid grid-cols-3 gap-1 rounded-full bg-surface-2 p-1">
            {(['system', 'light', 'dark'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={theme === t}
                onClick={() => setTheme(t)}
                className={`min-h-10 rounded-full px-5 text-sm font-semibold capitalize transition ${theme === t ? 'bg-ink text-bg' : 'text-ink-2 hover:text-ink'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Voice and speaking" id="s-voice">
          <VoiceSection />
        </Section>

        <Section title="Hindi hints" id="s-hindi">
          <div className="flex items-center justify-between gap-4">
            <p className="text-ink-2">
              Show short Hindi notes next to phrases and grammar. <span lang="hi">उदाहरण: धन्यवाद = Danke</span>
            </p>
            <Switch
              label="Hindi hints"
              checked={profile?.hindi ?? false}
              disabled={!profile}
              onChange={(v) => update((s) => (s.profile ? { ...s, profile: { ...s.profile, hindi: v } } : s))}
            />
          </div>
          {!profile && <p className="mt-2 text-sm text-muted">Set up your profile first.</p>}
        </Section>

        <Section title="Your data" id="s-data">
          <DataSection />
        </Section>

        <Section title="About Kommpass" id="s-about">
          <div className="prose-k text-sm">
            <p>
              Kommpass is a German course and Germany hub for people moving from India to Germany or Switzerland for work. Free while in early access. Made by K S Pankaj.
            </p>
            <p>
              All lessons, exercises, guides and illustrations are original to Kommpass. Exam practice is in the style of Goethe, telc and ÖSD exams; Kommpass is not affiliated with them. Hub guides summarise official sources and show when they were checked; always confirm with the source before you act.
            </p>
            <p>Fonts: Jost and Inter, under the SIL Open Font License 1.1. Speech uses your browser’s built-in voices and speech recognition.</p>
          </div>
        </Section>
      </div>
    </div>
  )
}
