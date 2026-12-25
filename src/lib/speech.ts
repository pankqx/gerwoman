/** Honest wrappers around browser speech: every function reports what the device can really do. */

export function germanVoice(prefer: 'de-DE' | 'de-CH' = 'de-DE'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('de'))
  return voices.find((v) => v.lang.replace('_', '-') === prefer) ?? voices.find((v) => /de-DE/i.test(v.lang.replace('_', '-'))) ?? voices[0] ?? null
}

export type TtsSupport = 'ready' | 'no-german-voice' | 'unsupported'

export function ttsSupport(): TtsSupport {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return 'unsupported'
  return germanVoice() ? 'ready' : 'no-german-voice'
}

/** Speaks German text. Resolves false if the device cannot actually do it. */
export function speak(text: string, rate = 0.95): Promise<boolean> {
  return new Promise((resolve) => {
    const voice = germanVoice()
    if (!voice) return resolve(false)
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = rate
    u.onend = () => resolve(true)
    u.onerror = () => resolve(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
  })
}

export function onVoicesChanged(cb: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return () => {}
  window.speechSynthesis.addEventListener('voiceschanged', cb)
  return () => window.speechSynthesis.removeEventListener('voiceschanged', cb)
}

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: { 0: { 0: { transcript: string } } } }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}

export function recognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as unknown as Record<string, unknown>
  return Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition)
}

export type ListenResult = { ok: true; transcript: string } | { ok: false; reason: 'unsupported' | 'denied' | 'no-speech' | 'error'; detail?: string }

/** One utterance of German speech recognition. Never fabricates a transcript. */
export function listenOnce(lang = 'de-DE'): Promise<ListenResult> {
  return new Promise((resolve) => {
    const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike }
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Ctor) return resolve({ ok: false, reason: 'unsupported' })
    const rec = new Ctor()
    let settled = false
    const done = (r: ListenResult) => {
      if (!settled) {
        settled = true
        resolve(r)
      }
    }
    rec.lang = lang
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (e) => done({ ok: true, transcript: e.results[0][0].transcript })
    rec.onerror = (e) =>
      done({ ok: false, reason: e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : e.error === 'no-speech' ? 'no-speech' : 'error', detail: e.error })
    rec.onend = () => done({ ok: false, reason: 'no-speech' })
    try {
      rec.start()
    } catch (err) {
      done({ ok: false, reason: 'error', detail: String(err) })
    }
  })
}
