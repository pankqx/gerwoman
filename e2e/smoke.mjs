// End-to-end smoke test: `npm run build && npm run test:e2e`.
// Uses Google Chrome by default; set CHROME_PATH to use any Chromium build. SHOTS=dir saves screenshots.
import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'
import assert from 'node:assert/strict'

const shots = process.env.SHOTS
const port = 4180
const base = `http://localhost:${port}`
const server = await preview({ preview: { port, strictPort: true }, logLevel: 'silent' })
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox', '--no-zygote', '--headless=new'] } : { channel: 'chrome' },
)
// Load the real content modules so the test answers from the same data the app uses.
const loader = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
const { lessonBySlug } = await loader.ssrLoadModule('/src/content/course.ts')
const { shuffled } = await loader.ssrLoadModule('/src/lib/match.ts')
const { placementQuestions } = await loader.ssrLoadModule('/src/modules/onboarding/placement.ts')

const errors = []
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Answers every exercise correctly. Mirrors ExercisePlayer: options are shuffled with `${seed}:${index}`. */
async function solve(page, exercises, seed, { onlyCorrectFor } = {}) {
  for (let i = 0; i < exercises.length; i++) {
    const e = exercises[i]
    await page.getByText(`${i + 1} / ${exercises.length}`, { exact: true }).waitFor()
    if (onlyCorrectFor && !onlyCorrectFor(i)) {
      await page.getByRole('button', { name: 'I don’t know' }).click()
      await page.getByRole('heading', { name: 'Not quite', exact: true }).waitFor()
    } else {
      if (e.kind === 'mcq' || e.kind === 'listen') {
        const index = shuffled(e.options, `${seed}:${i}`).indexOf(e.options[0])
        await page.getByRole('group', { name: 'Answer choices' }).getByRole('button').nth(index).click()
      } else if (e.kind === 'order') {
        const bank = page.getByRole('group', { name: 'Word bank' })
        for (const token of e.tokens) await bank.locator('button:enabled', { hasText: new RegExp(`^${escape(token)}$`) }).first().click()
        await page.getByRole('button', { name: 'Check', exact: true }).click()
      } else if (e.kind === 'type') {
        await page.getByLabel('Your answer').fill(e.accept[0])
        await page.getByRole('button', { name: 'Check', exact: true }).click()
      } else if (e.kind === 'speak') {
        await page.getByRole('button', { name: 'Skip — I said it aloud' }).click()
      }
      await page.getByRole('heading', { name: 'Correct', exact: true }).waitFor()
    }
    await page.getByRole('button', { name: i + 1 < exercises.length ? /^Next/ : /^Finish/ }).click()
  }
}

async function run(name, viewport) {
  const mobile = viewport.width < 1024
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(`${name}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  const shot = async (label) => shots && (await page.waitForTimeout(700), await page.screenshot({ path: `${shots}/${name}-${label}.png`, fullPage: label !== 'hero' }))
  const noOverflow = async (label) => {
    const wide = await page.evaluate(() => {
      if (document.documentElement.scrollWidth <= window.innerWidth + 1) return null
      const over = (e) => e.getBoundingClientRect().right > window.innerWidth + 1
      const el = [...document.querySelectorAll('body *')].find((e) => over(e) && ![...e.children].some(over))
      return (el ? `${el.tagName.toLowerCase()}.${el.className} “${(el.textContent ?? '').slice(0, 40)}”` : 'unknown element') + ` (${document.documentElement.scrollWidth} > ${window.innerWidth})`
    })
    assert.equal(wide, null, `${name}: horizontal overflow on ${label}: ${wide}`)
  }
  const nav = async (label) => {
    const inMore = ['Words', 'Work studio', 'Exams', 'Tools', 'Settings'].includes(label)
    if (mobile && inMore) {
      await page.getByRole('button', { name: 'More', exact: true }).click()
      await page.getByRole('dialog', { name: 'More sections' }).getByRole('link', { name: label }).click()
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).locator('visible=true').getByRole('link', { name: new RegExp(label) }).click()
    }
  }

  // Landing
  await page.goto(base)
  await page.getByRole('heading', { level: 1, name: /Your German/ }).waitFor()
  await page.getByText('lessons, A1 to B2').waitFor()
  await shot('hero')
  await noOverflow('landing')

  // /app without a profile goes to onboarding
  await page.goto(`${base}/app`)
  await page.waitForURL('**/start')

  // Onboarding (each step waits for its heading, because steps cross-fade)
  const step = (title) => page.getByRole('heading', { level: 1, name: title }).waitFor()
  await step('What should we call you?')
  await page.getByLabel('Your name').fill('Tester')
  await page.getByRole('button', { name: 'Continue' }).click()
  await step('What will you do in Germany?')
  assert.ok(await page.getByRole('button', { name: 'Continue' }).isDisabled(), 'Continue must wait for an answer')
  await page.getByText('IT & software').click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await step('Where are you going?')
  await page.getByText('Germany', { exact: true }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await step('Which level do you need?')
  await page.locator('label', { hasText: 'Many jobs ask for B1' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await step('How many minutes a day?')
  await page.getByText('Steady').click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await step('When do you plan to move?')
  await page.getByRole('button', { name: 'Skip' }).click()
  await step('Show short Hindi hints?')
  await page.getByText('Yes, show Hindi hints').click()
  await noOverflow('onboarding')
  await shot('onboarding')
  await page.getByRole('button', { name: 'Continue' }).click()
  await step('Do you know some German already?')

  if (mobile) {
    await page.getByRole('button', { name: /total beginner/ }).click()
    await page.getByText('Starting from the beginning.').waitFor()
  } else {
    // Placement: A1 right, everything else "I don't know" -> starts at A2
    await page.getByRole('button', { name: /Take the placement check/ }).click()
    const ex = placementQuestions.map((q) => ({ kind: 'mcq', prompt: q.prompt, options: q.options, explain: q.explain }))
    await solve(page, ex, 'placement', { onlyCorrectFor: (i) => placementQuestions[i].level === 'A1' })
    await page.getByText('Placed by the check.').waitFor()
    assert.match(await page.locator('main').innerText(), /A2\s*·\s*Settle in/)
  }
  await page.getByText('Rough estimate at 20 min a day').waitFor()
  await noOverflow('plan')
  await shot('plan')
  await page.getByRole('button', { name: 'Open my dashboard' }).click()
  await page.waitForURL('**/app')

  // Today
  await page.getByRole('heading', { level: 1, name: /Guten (Morgen|Tag|Abend), Tester/ }).waitFor()
  await page.getByText('Daily goal').waitFor()
  await noOverflow('today')
  await shot('today')

  // Course
  await nav('Course')
  await page.waitForURL('**/app/course')
  await page.getByText('Recommended next').first().waitFor()
  await noOverflow('course')
  await shot('course')

  // The recommended lesson, answered perfectly
  await page.getByRole('link', { name: /recommended next/ }).first().click()
  await page.waitForURL('**/app/lesson/**')
  const slug = page.url().split('/lesson/')[1]
  const lesson = lessonBySlug(slug)
  assert.ok(lesson, `lesson ${slug} exists in content`)
  if (mobile) assert.equal(lesson.level, 'A1', 'a beginner starts with an A1 lesson')
  else assert.equal(lesson.level, 'A2', 'placement at A2 recommends an A2 lesson')
  await page.getByRole('heading', { level: 1, name: lesson.title }).waitFor()
  await noOverflow('lesson-intro')
  await shot('lesson-intro')
  await page.getByRole('button', { name: 'Start lesson' }).click()
  await page.getByText(lesson.phrases[0].de, { exact: true }).first().waitFor()
  await noOverflow('lesson-phrases')
  await page.getByRole('button', { name: 'Practice these' }).click()
  // Grammar and culture steps (when the lesson has them) lead to practice.
  const practice = page.getByText(`1 / ${lesson.exercises.length}`, { exact: true })
  for (let guard = 0; guard < 8 && !(await practice.isVisible()); guard++) {
    if (await page.getByText('How it works').isVisible()) {
      await noOverflow('lesson-grammar')
      await shot('lesson-grammar')
    }
    const more = page.getByRole('button', { name: /^(Continue|Start practice)$/ })
    if (await more.isVisible().catch(() => false)) await more.click().catch(() => {})
    await page.waitForTimeout(450)
  }
  await solve(page, lesson.exercises, lesson.slug)
  await page.getByRole('heading', { level: 1, name: 'Ausgezeichnet!' }).waitFor()
  await page.getByText('+50 XP').waitFor()
  await page.getByText(`${lesson.phrases.length} ${lesson.phrases.length === 1 ? 'phrase' : 'phrases'} added to Review`).waitFor()
  await noOverflow('lesson-result')
  await shot('lesson-result')

  // Review: the lesson's phrases are due now
  await nav('Review')
  await page.waitForURL('**/app/review')
  await page.getByText(`1 / ${lesson.phrases.length}`, { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Show answer' }).click()
  await page.getByRole('button', { name: /Good/ }).click()
  await page.getByText(`2 / ${lesson.phrases.length}`, { exact: true }).waitFor()
  await noOverflow('review')
  await shot('review')

  // Today reflects the lesson
  await nav('Today')
  await page.getByText('1 lesson done').waitFor()
  await page.getByText(/Streak 1 day/).first().waitFor()

  // Settings: theme, then erase
  await nav('Settings')
  await page.waitForURL('**/app/settings')
  await page.getByRole('heading', { level: 1, name: 'Make it yours.' }).waitFor()
  await page.getByRole('radio', { name: 'dark' }).click()
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), 'dark')
  await noOverflow('settings')
  await shot('settings-dark')
  await page.reload()
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), 'dark', 'theme survives a reload')
  await page.getByRole('button', { name: 'Erase all data' }).click()
  await page.getByRole('button', { name: 'Yes, erase everything' }).click()
  await page.waitForURL(`${base}/`)

  // The hub can be browsed without a profile
  await page.goto(`${base}/app/hub`)
  await page.getByRole('heading', { level: 1 }).first().waitFor()
  assert.ok(page.url().endsWith('/app/hub'), 'hub does not redirect to onboarding')
  await noOverflow('hub')

  // Unknown pages
  await page.goto(`${base}/app/nowhere`)
  await page.getByRole('heading', { name: 'Wrong turn.' }).waitFor()
  await context.close()
}

let failed = false
try {
  await run('mobile', { width: 390, height: 844 })
  await run('desktop', { width: 1280, height: 800 })
  assert.deepEqual(errors, [], 'console errors')
  console.log('e2e smoke: PASS (mobile 390px + desktop 1280px)')
} catch (e) {
  failed = true
  console.error('e2e smoke: FAIL\n', e)
  if (errors.length) console.error('console errors:', errors)
} finally {
  await browser.close()
  await server.close()
  await loader.close()
  process.exit(failed ? 1 : 0)
}
