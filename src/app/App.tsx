import { lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { Loader } from '@/components/Loader'
import { Bauhaus } from '@/components/Art'
import { useStore } from '@/lib/store'
import { Landing } from '@/modules/landing/Landing'

const named = <K extends string>(load: () => Promise<Record<K, ComponentType>>, key: K) => lazy(() => load().then((m) => ({ default: m[key] })))

const Onboarding = named(() => import('@/modules/onboarding/Onboarding'), 'Onboarding')
const Today = named(() => import('@/modules/dashboard/Today'), 'Today')
const CourseMap = named(() => import('@/modules/course/CourseMap'), 'CourseMap')
const LessonPage = named(() => import('@/modules/lessons/LessonPage'), 'LessonPage')
const ReviewPage = named(() => import('@/modules/review/ReviewPage'), 'ReviewPage')
const SettingsPage = named(() => import('@/modules/settings/SettingsPage'), 'SettingsPage')
const WordsPage = named(() => import('@/modules/words/WordsPage'), 'WordsPage')
const WorkPage = named(() => import('@/modules/work/WorkPage'), 'WorkPage')
const ExamsPage = named(() => import('@/modules/exams/ExamsPage'), 'ExamsPage')
const HubPage = named(() => import('@/modules/hub/HubPage'), 'HubPage')
const ToolsPage = named(() => import('@/modules/tools/ToolsPage'), 'ToolsPage')

function Page({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Loader />}>{children}</Suspense>
}

/** Today needs a profile to plan the day; everything else can be browsed without one. */
function RequireProfile({ children }: { children: ReactNode }) {
  const has = useStore((s) => s.profile !== null)
  return has ? <>{children}</> : <Navigate to="/start" replace />
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function Title() {
  const { pathname } = useLocation()
  useEffect(() => {
    const map: [RegExp, string][] = [
      [/^\/start/, 'Get started'],
      [/^\/app\/?$/, 'Today'],
      [/^\/app\/course/, 'Course'],
      [/^\/app\/lesson/, 'Lesson'],
      [/^\/app\/review/, 'Review'],
      [/^\/app\/words/, 'Words'],
      [/^\/app\/work/, 'Work studio'],
      [/^\/app\/exams/, 'Exams'],
      [/^\/app\/hub/, 'Germany hub'],
      [/^\/app\/tools/, 'Tools'],
      [/^\/app\/settings/, 'Settings'],
    ]
    const hit = map.find(([re]) => re.test(pathname))
    document.title = hit ? `${hit[1]} · Kommpass` : 'Kommpass — German for your move to Germany'
  }, [pathname])
  return null
}

export function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <div className="mb-8 h-32 w-32 overflow-hidden rounded-[2rem]">
        <Bauhaus seed={3} className="h-full w-full" />
      </div>
      <p className="eyebrow">404 · Falsche Abzweigung</p>
      <h1 className="display mt-3 text-4xl font-semibold">Wrong turn.</h1>
      <p className="mt-3 text-ink-2">This page doesn’t exist. Even the best compass needs a reset sometimes.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/app" className="btn btn-primary">
          Go to Today
        </Link>
        <Link to="/" className="btn btn-ghost">
          Home
        </Link>
      </div>
    </div>
  )
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Title />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/start" element={<Page><Onboarding /></Page>} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<RequireProfile><Page><Today /></Page></RequireProfile>} />
          <Route path="course" element={<Page><CourseMap /></Page>} />
          <Route path="lesson/:slug" element={<Page><LessonPage /></Page>} />
          <Route path="review" element={<Page><ReviewPage /></Page>} />
          <Route path="settings" element={<Page><SettingsPage /></Page>} />
          <Route path="words/*" element={<Page><WordsPage /></Page>} />
          <Route path="work/*" element={<Page><WorkPage /></Page>} />
          <Route path="exams/*" element={<Page><ExamsPage /></Page>} />
          <Route path="hub/*" element={<Page><HubPage /></Page>} />
          <Route path="tools/*" element={<Page><ToolsPage /></Page>} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
