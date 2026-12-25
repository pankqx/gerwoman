import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import type { Level } from '@/content/types'
import { lessonNumber, lessonsFor, levelInfo, levelProgress, levels, nextLesson, unitsFor } from '@/content/course'
import { Bauhaus, hashSeed } from '@/components/Art'
import { PageHeader } from '@/components/PageHeader'
import { useStore } from '@/lib/store'

export function CourseMap() {
  const progress = useStore((s) => s.lessons)
  const start = useStore((s) => s.profile?.start ?? 'A1')
  const next = nextLesson(progress, start)
  const [tab, setTab] = useState<Level>(next?.level ?? start)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const done = Object.keys(progress).length

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? levels.length - 1 : (i + dir + levels.length) % levels.length
    setTab(levels[j]!.id)
    tabs.current[j]?.focus()
  }

  const info = levelInfo(tab)
  const units = unitsFor(tab)

  return (
    <div>
      <PageHeader eyebrow="Course" title="Your route, A1 to B2." aside={<p className="text-sm text-muted">{done} lessons completed</p>}>
        Four levels, one route. Nothing is locked: jump in where you like. We mark the lesson we recommend next.
      </PageHeader>

      <div role="tablist" aria-label="Levels" className="scrollbar-none -mx-4 mb-8 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
        {levels.map((l, i) => {
          const pct = Math.round(levelProgress(l.id, progress) * 100)
          const selected = tab === l.id
          return (
            <button
              key={l.id}
              ref={(el) => {
                tabs.current[i] = el
              }}
              role="tab"
              id={`tab-${l.id}`}
              aria-selected={selected}
              aria-controls={`panel-${l.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(l.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`relative min-w-[9.5rem] shrink-0 overflow-hidden rounded-2xl border-2 p-4 text-left transition ${selected ? 'border-ink bg-surface' : 'border-line hover:border-ink/40'}`}
            >
              <span className="flex items-center justify-between">
                <span className="display rounded-md px-2 py-0.5 text-sm font-bold" style={{ background: l.color, color: l.onColor }}>
                  {l.id}
                </span>
                <span className="text-xs font-semibold tabular-nums text-muted">{pct}%</span>
              </span>
              <span className="display mt-3 block text-lg font-semibold">{l.name}</span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: l.color }} />
              </span>
            </button>
          )
        })}
      </div>

      <section role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="display text-3xl font-semibold">
                {info.id} · {info.name}
              </h2>
              <p className="mt-1 max-w-2xl text-ink-2">{info.description}</p>
            </div>
            <p className="text-sm text-muted">{lessonsFor(tab).length} lessons</p>
          </div>

          {units.length === 0 && <p className="card p-6 text-ink-2">Lessons for this level are on their way.</p>}

          <div className="grid gap-10">
            {units.map((unit, ui) => {
              const unitDone = unit.lessons.filter((l) => progress[l.slug] !== undefined).length
              return (
                <section key={unit.name} aria-labelledby={`unit-${tab}-${ui}`}>
                  <div className="mb-4 flex items-center gap-3">
                    <span aria-hidden="true" className={`block h-3 w-3 ${['rounded-full', '', 'rounded-full', ''][ui % 4]}`} style={{ background: info.color }} />
                    <h3 id={`unit-${tab}-${ui}`} className="display text-xl font-semibold">
                      {unit.name}
                    </h3>
                    <span className="text-sm text-muted">
                      {unitDone}/{unit.lessons.length}
                    </span>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {unit.lessons.map((lesson) => {
                      const best = progress[lesson.slug]
                      const isNext = next?.slug === lesson.slug
                      return (
                        <li key={lesson.slug}>
                          <Link
                            to={`/app/lesson/${lesson.slug}`}
                            className={`card card-hover group flex h-full gap-4 p-3 ${isNext ? 'border-2 border-red' : ''}`}
                            aria-label={`Lesson ${lessonNumber(lesson.slug)}: ${lesson.title}${best !== undefined ? `, done, best ${Math.round(best * 100)}%` : isNext ? ', recommended next' : ''}`}
                          >
                            <span className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-2xl" aria-hidden="true">
                              <Bauhaus seed={hashSeed(lesson.slug)} className="h-full w-full transition duration-500 group-hover:scale-110" />
                              <span className="display absolute bottom-1.5 left-1.5 rounded-md bg-ink px-1.5 text-xs font-bold text-bg">{lessonNumber(lesson.slug)}</span>
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col py-1 pr-1">
                              <span className="display text-base font-semibold leading-snug">{lesson.title}</span>
                              <span className="mt-1 line-clamp-2 text-sm text-ink-2">{lesson.goal}</span>
                              <span className="mt-auto pt-2">
                                {best !== undefined ? (
                                  <span className="chip border-green text-green">
                                    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
                                    Done · {Math.round(best * 100)}%
                                  </span>
                                ) : isNext ? (
                                  <span className="chip border-red bg-red text-on-accent">Recommended next</span>
                                ) : (
                                  <span className="text-xs font-medium text-muted">{lesson.exercises.length} exercises</span>
                                )}
                              </span>
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )
            })}
          </div>
        </motion.div>
      </section>
    </div>
  )
}
