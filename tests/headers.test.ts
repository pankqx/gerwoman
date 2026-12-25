import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JS helper without types
import { cspHash, inlineScripts } from '../scripts/csp-hash.mjs'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const { headers } = JSON.parse(readFileSync(new URL('../security/headers.json', import.meta.url), 'utf8')) as { headers: Record<string, string> }
const csp = headers['Content-Security-Policy']!

const directive = (name: string) => csp.split(';').map((d) => d.trim()).find((d) => d.startsWith(`${name} `)) ?? ''

describe('security headers', () => {
  it('allow exactly the inline scripts in index.html, by hash', () => {
    const scripts = inlineScripts(html) as string[]
    expect(scripts.length).toBe(1)
    const hashes = scripts.map((s) => cspHash(s) as string)
    expect(directive('script-src')).toBe(`script-src 'self' ${hashes.join(' ')}`)
  })
  it('never allow unsafe script sources', () => {
    expect(directive('script-src')).not.toMatch(/unsafe-inline|unsafe-eval|\*/)
    expect(directive('object-src')).toBe("object-src 'none'")
    expect(directive('default-src')).toBe("default-src 'self'")
    expect(directive('connect-src')).toBe("connect-src 'self'")
  })
  it('send the basic hardening headers', () => {
    expect(headers['X-Content-Type-Options']).toBe('nosniff')
    expect(headers['Referrer-Policy']).toBeTruthy()
    expect(headers['Permissions-Policy']).toMatch(/microphone=\(self\)/)
  })
  it('the inline theme script reads the same storage key as the app', () => {
    const store = readFileSync(new URL('../src/lib/store.ts', import.meta.url), 'utf8')
    const key = /const KEY = '([^']+)'/.exec(store)![1]!
    expect(inlineScripts(html)[0]).toContain(`'${key}'`)
  })
})
