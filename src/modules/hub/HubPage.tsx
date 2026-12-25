import { useMemo, useState } from 'react'
import { Link, Route, Routes, useParams, useSearchParams } from 'react-router-dom'
import { checklist, guides } from '@/content/hub'
import type { ChecklistItem, Guide } from '@/content/types'
import { PageHeader, Rich } from '@/components/PageHeader'
import { Speak } from '@/components/Speak'
import { Bauhaus } from '@/components/Art'
import { update, useStore } from '@/lib/store'
import { Appear, ArtTile, BackLink, EmptyState, NotFound, ProgressRing, countryLabel } from '@/modules/tools/kit'

type CountryFilter = 'DE' | 'CH' | 'all'
const CATEGORY_ORDER = ['Before you go', 'First weeks', 'Work life', 'Money', 'Switzerland']
const savedId = (slug: string) => `hub:${slug}`

const fits = (c: 'DE' | 'CH' | 'both', f: CountryFilter) => f === 'all' || c === 'both' || c === f

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/** Country choice lives in the URL (?c=DE|CH|all) so it survives navigation; default from the profile. */
function useCountry(): [CountryFilter, (c: CountryFilter) => void] {
  const profileCountry = useStore((s) => s.profile?.country)
  const [params, setParams] = useSearchParams()
  const raw = params.get('c')
  const value: CountryFilter = raw === 'DE' || raw === 'CH' || raw === 'all' ? raw : (profileCountry ?? 'all')
  return [
    value,
    (c) =>
      setParams(
        (p) => {
          const n = new URLSearchParams(p)
          n.set('c', c)
          return n
        },
        { replace: true },
      ),
  ]
}

function CountrySwitch({ value, onChange }: { value: CountryFilter; onChange: (c: CountryFilter) => void }) {
  const opts: { key: CountryFilter; label: string }[] = [
    { key: 'DE', label: 'Germany' },
    { key: 'CH', label: 'Switzerland' },
    { key: 'all', label: 'Both' },
  ]
  return (
    <div role="radiogroup" aria-label="Country" className="inline-flex rounded-full border border-line bg-surface p-1">
      {opts.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          onClick={() => onChange(o.key)}
          className={`min-h-10 rounded-full px-4 text-sm font-semibold transition ${value === o.key ? 'bg-ink text-bg' : 'text-ink-2 hover:bg-surface-2'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function HubPage() {
  return (
    <Routes>
      <Route index element={<HubIndex />} />
      <Route path="checklist" element={<Checklist />} />
      <Route path=":slug" element={<GuideRoute />} />
    </Routes>
  )
}

/* ---------------- Index ---------------- */

function HubIndex() {
  const [country, setCountry] = useCountry()
  const [q, setQ] = useState('')
  const saved = useStore((s) => s.saved)
  const done = useStore((s) => s.checklist)

  const visible = useMemo(() => {
    const n = q.trim().toLowerCase()
    return guides.filter((g) => {
      if (!fits(g.country, country)) return false
      if (!n) return true
      const hay = [g.title, g.summary, g.category, ...g.sections.flatMap((s) => [s.heading, ...(s.words ?? []).flatMap((w) => [w.de, w.en])])].join(' ').toLowerCase()
      return hay.includes(n)
    })
  }, [q, country])

  const categories = useMemo(() => {
    const cats = [...new Set(visible.map((g) => g.category))]
    return cats.sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a)
      const ib = CATEGORY_ORDER.indexOf(b)
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
    })
  }, [visible])

  const items = checklist.filter((c) => fits(c.country, country))
  const doneCount = items.filter((c) => done[c.id]).length
  const savedGuides = guides.filter((g) => saved.includes(savedId(g.slug)))

  return (
    <div>
      <section className="card relative mb-8 overflow-hidden">
        <div className="grid md:grid-cols-[1.4fr_1fr]">
          <div className="relative z-10 p-6 md:p-10">
            <p className="eyebrow">Germany hub</p>
            <h1 className="display mt-2 text-4xl font-semibold leading-[1.05] md:text-5xl">Everything about the move, in one place</h1>
            <p className="mt-3 max-w-xl text-ink-2">Visas, Anmeldung, bank, health insurance, contracts and the unwritten rules of German and Swiss offices, explained plainly with the official sources.</p>
            <div className="mt-6">
              <CountrySwitch value={country} onChange={setCountry} />
            </div>
          </div>
          <div className="relative hidden min-h-64 md:block" aria-hidden="true">
            <Bauhaus seed={0} className="k-float absolute inset-0 h-full w-full" />
          </div>
        </div>
      </section>

      <Link to={`checklist?c=${country}`} className="card card-hover group mb-8 flex items-center gap-5 p-5 md:p-6">
        <ProgressRing value={items.length ? doneCount / items.length : 0} size={72} label={`${doneCount} of ${items.length} checklist steps done`} />
        <div className="flex-1">
          <p className="eyebrow">Your move checklist</p>
          <h2 className="display mt-1 text-2xl font-semibold group-hover:underline">{doneCount === 0 ? 'Start your move plan' : doneCount === items.length && items.length > 0 ? 'Everything ticked off. Willkommen!' : `${doneCount} of ${items.length} steps done`}</h2>
          <p className="mt-1 text-sm text-ink-2">From the visa appointment to your first payslip, step by step.</p>
        </div>
        <span className="hidden text-2xl sm:block" aria-hidden="true">
          →
        </span>
      </Link>

      <div className="mb-8">
        <label htmlFor="hub-search" className="mb-2 block text-sm font-semibold">
          Search the hub
        </label>
        <input id="hub-search" type="search" className="input" placeholder="Try “Anmeldung”, “Blue Card” or “health insurance”" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        <p className="mt-2 text-sm text-muted" aria-live="polite">
          {visible.length} {visible.length === 1 ? 'guide' : 'guides'}
          {country !== 'all' ? ` for ${countryLabel[country]}` : ''}
        </p>
      </div>

      {savedGuides.length > 0 && !q && (
        <section aria-labelledby="saved-h" className="mb-10">
          <h2 id="saved-h" className="display mb-3 text-2xl font-semibold">
            Saved for later
          </h2>
          <ul className="flex flex-wrap gap-2">
            {savedGuides.map((g) => (
              <li key={g.slug}>
                <Link to={`/app/hub/${g.slug}`} className="btn btn-ghost">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {guides.length === 0 ? (
        <EmptyState title="Guides are on their way" />
      ) : visible.length === 0 ? (
        <EmptyState title="No guide matches">
          <p>Try a shorter word, or switch the country to “Both”.</p>
        </EmptyState>
      ) : (
        categories.map((cat) => (
          <section key={cat} aria-labelledby={`cat-${cat}`} className="mb-10">
            <h2 id={`cat-${cat}`} className="display mb-4 text-2xl font-semibold">
              {cat}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible
                .filter((g) => g.category === cat)
                .map((g, i) => (
                  <li key={g.slug}>
                    <Appear delay={Math.min(i, 6) * 0.04} className="h-full">
                      <GuideCard g={g} saved={saved.includes(savedId(g.slug))} />
                    </Appear>
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}

function GuideCard({ g, saved }: { g: Guide; saved: boolean }) {
  return (
    <Link to={`/app/hub/${g.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
      <ArtTile slug={g.slug} className="h-20" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{countryLabel[g.country]}</span>
          {saved && <span className="chip">Saved</span>}
        </div>
        <h3 className="display text-lg font-semibold group-hover:underline">{g.title}</h3>
        <p className="text-sm text-ink-2">{g.summary}</p>
        <p className="mt-auto pt-2 text-xs text-muted">Checked {formatDate(g.checked)}</p>
      </div>
    </Link>
  )
}

/* ---------------- Guide ---------------- */

function GuideRoute() {
  const { slug } = useParams()
  const g = guides.find((x) => x.slug === slug)
  if (!g) return <NotFound what="guide" back="/app/hub" backLabel="Germany hub" />
  return <GuideReader key={g.slug} g={g} />
}

function GuideReader({ g }: { g: Guide }) {
  const saved = useStore((s) => s.saved.includes(savedId(g.slug)))
  const done = useStore((s) => s.checklist)
  const related = checklist.filter((c) => c.guide === g.slug)
  const more = guides.filter((x) => x.category === g.category && x.slug !== g.slug).slice(0, 3)
  const toggleSave = () =>
    update((s) => ({ ...s, saved: s.saved.includes(savedId(g.slug)) ? s.saved.filter((x) => x !== savedId(g.slug)) : [...s.saved, savedId(g.slug)].slice(-500) }))

  return (
    <article className="mx-auto max-w-3xl">
      <BackLink to="/app/hub">Germany hub</BackLink>
      <header className="mb-6">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{g.category}</span>
          <span className="chip">{countryLabel[g.country]}</span>
          <span className="chip">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Checked on {formatDate(g.checked)}
          </span>
        </div>
        <h1 className="display mt-4 text-4xl font-semibold leading-tight md:text-5xl">{g.title}</h1>
        <p className="mt-3 text-lg text-ink-2">{g.summary}</p>
        <button type="button" className={`btn mt-5 ${saved ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={saved} onClick={toggleSave}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M6 3h12v18l-6-4-6 4z" strokeLinejoin="round" />
          </svg>
          {saved ? 'Saved' : 'Save for later'}
        </button>
      </header>

      <p role="note" className="mb-8 rounded-2xl border-l-4 border-yellow bg-surface-2 p-4 text-sm text-ink-2">
        <strong className="text-ink">General information, not legal advice.</strong> Rules change — confirm with the official source.
      </p>

      <div className="flex flex-col gap-10">
        {g.sections.map((s, i) => (
          <section key={s.heading} aria-labelledby={`sec-${i}`}>
            <h2 id={`sec-${i}`} className="display mb-3 flex items-center gap-3 text-2xl font-semibold">
              <span className="h-3 w-3 shrink-0" style={{ background: ['var(--red)', 'var(--blue)', 'var(--yellow)'][i % 3], borderRadius: i % 3 === 1 ? '999px' : 0 }} aria-hidden="true" />
              {s.heading}
            </h2>
            <div className="prose-k">
              {s.body.map((p, k) => (
                <p key={k}>
                  <Rich text={p} />
                </p>
              ))}
            </div>
            {s.steps && s.steps.length > 0 && (
              <ol className="mt-4 flex flex-col gap-3">
                {s.steps.map((st, k) => (
                  <li key={k} className="flex gap-3">
                    <span className="display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-bg" aria-hidden="true">
                      {k + 1}
                    </span>
                    <span className="pt-1 text-ink-2">
                      <span className="sr-only">Step {k + 1}: </span>
                      <Rich text={st} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {s.words && s.words.length > 0 && (
              <div className="card mt-4 p-4">
                <p className="eyebrow mb-2">German you'll meet here</p>
                <ul className="divide-y divide-line">
                  {s.words.map((w) => (
                    <li key={w.de} className="flex items-start gap-3 py-2">
                      <Speak text={w.de} size="sm" />
                      <div>
                        <p lang="de" className="font-semibold">
                          {w.de}
                        </p>
                        <p className="text-sm text-muted">
                          {w.en}
                          {w.note ? ` · ${w.note}` : ''}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>

      {related.length > 0 && (
        <section aria-labelledby="rel-h" className="card mt-10 p-5">
          <h2 id="rel-h" className="display mb-3 text-xl font-semibold">
            On your checklist
          </h2>
          <ChecklistRows items={related} done={done} />
          <Link to="/app/hub/checklist" className="btn btn-ghost mt-3">
            Open the full checklist
          </Link>
        </section>
      )}

      {g.sources.length > 0 && (
        <section aria-labelledby="src-h" className="mt-10">
          <h2 id="src-h" className="display mb-3 text-xl font-semibold">
            Official sources
          </h2>
          <ul className="flex flex-col gap-2">
            {g.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-blue underline-offset-4 hover:underline">
                  {s.label}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {more.length > 0 && (
        <section aria-labelledby="more-h" className="mt-12">
          <h2 id="more-h" className="display mb-4 text-xl font-semibold">
            More in {g.category}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {more.map((m) => (
              <li key={m.slug}>
                <GuideCard g={m} saved={false} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

/* ---------------- Checklist ---------------- */

function ChecklistRows({ items, done }: { items: ChecklistItem[]; done: Record<string, boolean> }) {
  const toggle = (id: string, v: boolean) => update((s) => ({ ...s, checklist: { ...s.checklist, [id]: v } }))
  return (
    <ul className="flex flex-col">
      {items.map((c) => {
        const guide = c.guide ? guides.find((g) => g.slug === c.guide) : undefined
        const on = !!done[c.id]
        return (
          <li key={c.id} className="flex items-start gap-3 border-b border-line py-3 last:border-0">
            <input id={`ck-${c.id}`} type="checkbox" checked={on} onChange={(e) => toggle(c.id, e.target.checked)} className="mt-1 h-6 w-6 shrink-0 cursor-pointer accent-[var(--green)]" aria-describedby={`ckd-${c.id}`} />
            <div className="min-w-0 flex-1">
              <label htmlFor={`ck-${c.id}`} className={`cursor-pointer font-semibold ${on ? 'text-muted line-through' : ''}`}>
                {c.title}
              </label>
              <p id={`ckd-${c.id}`} className="text-sm text-ink-2">
                {c.detail}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {c.country !== 'both' && <span className="chip">{countryLabel[c.country]}</span>}
                {guide && (
                  <Link to={`/app/hub/${guide.slug}`} className="inline-flex min-h-8 items-center text-sm font-semibold text-blue underline-offset-4 hover:underline">
                    Read: {guide.title} →
                  </Link>
                )}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Checklist() {
  const [country, setCountry] = useCountry()
  const done = useStore((s) => s.checklist)
  const items = checklist.filter((c) => fits(c.country, country))
  const phases = [...new Set(items.map((c) => c.phase))]
  const doneCount = items.filter((c) => done[c.id]).length

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink to={`/app/hub?c=${country}`}>Germany hub</BackLink>
      <PageHeader
        eyebrow="Your move checklist"
        title="One step at a time"
        aside={<ProgressRing value={items.length ? doneCount / items.length : 0} size={96} stroke={9} label={`${doneCount} of ${items.length} steps done`} color="var(--green)" />}
      >
        <p>Tick things off as you go. Your progress stays on this device.</p>
      </PageHeader>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <CountrySwitch value={country} onChange={setCountry} />
        <p className="text-sm text-muted" aria-live="polite">
          {doneCount} of {items.length} done
        </p>
      </div>
      {items.length === 0 ? (
        <EmptyState title="No checklist steps yet" />
      ) : (
        <div className="flex flex-col gap-6">
          {phases.map((p) => {
            const list = items.filter((c) => c.phase === p)
            const n = list.filter((c) => done[c.id]).length
            return (
              <section key={p} aria-labelledby={`ph-${p}`} className="card p-5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 id={`ph-${p}`} className="display text-xl font-semibold">
                    {p}
                  </h2>
                  <span className={`chip ${n === list.length ? 'border-transparent bg-green text-on-accent' : ''}`}>
                    {n}/{list.length}
                  </span>
                </div>
                <ChecklistRows items={list} done={done} />
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
