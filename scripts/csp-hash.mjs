// Prints the CSP hash of the inline theme script in index.html: `node scripts/csp-hash.mjs`.
// Pass --write to update security/headers.json with it.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
export function inlineScripts(html) {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
}
export function cspHash(source) {
  return `'sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}'`
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const html = readFileSync(new URL('index.html', root), 'utf8')
  const hashes = inlineScripts(html).map(cspHash)
  console.log(hashes.join(' '))
  if (process.argv.includes('--write')) {
    const file = new URL('security/headers.json', root)
    const json = JSON.parse(readFileSync(file, 'utf8'))
    json.headers['Content-Security-Policy'] = json.headers['Content-Security-Policy'].replace(/script-src [^;]*/, `script-src 'self' ${hashes.join(' ')}`)
    writeFileSync(file, JSON.stringify(json, null, 2) + '\n')
    console.log('security/headers.json updated')
  }
}
