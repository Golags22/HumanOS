import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './ui/layout/AppShell'
import { Today } from './ui/screens/Today'
import { Outcomes } from './ui/screens/Outcomes'
import { Inbox } from './ui/screens/Inbox'
import { InboxItem } from './ui/screens/InboxItem'
import { Floor, RecoveryPlan } from './ui/screens/Floor'
import { Evening } from './ui/screens/Evening'
import { Onboarding } from './ui/screens/Onboarding'
import { Projects, ProjectDetail, ProjectForm } from './ui/screens/Projects'
import { People, PersonForm } from './ui/screens/People'
import { Money, TransactionForm } from './ui/screens/Money'
import { Food } from './ui/screens/Food'
import { More } from './ui/screens/More'
import { Dashboard, DomainDetail } from './ui/screens/Dashboard'
import { Rules, RuleForm, Charter, CharterEdit, Plan, Settings } from './ui/screens/Foundation'
import { Reviews, WeeklyReview, MonthlyReview, QuarterlyReview, YearReview } from './ui/screens/Reviews'
import { useDayRollover, useNow, useTheme } from './logic/hooks'
import { useStore } from './logic/store'
import { demoData } from './logic/demo'
import { useIsDesktop } from './ui/useIsDesktop'
import { useCalendarSync, useReminders } from './logic/background'

/** The preview build (VITE_DEMO=1) fills the app with the canvas sample content once. */
function useDemoSeed() {
  const seeded = useStore((s) => s.demoSeeded)
  const load = useStore((s) => s.loadDemo)
  useEffect(() => {
    if (import.meta.env.VITE_DEMO === '1' && !seeded) load(demoData(new Date()))
  }, [seeded, load])
}

/** First run goes to the welcome flow. */
function FirstRun({ children }: { children: React.ReactNode }) {
  const onboarded = useStore((s) => s.onboarded)
  const seeded = useStore((s) => s.demoSeeded)
  const { pathname } = useLocation()
  if (import.meta.env.VITE_DEMO === '1' && !seeded) return null
  if (!onboarded && pathname !== '/welcome') return <Navigate to="/welcome" replace />
  return <>{children}</>
}

export default function App() {
  const now = useNow()
  useTheme()
  useDayRollover(now)
  useDemoSeed()
  useReminders()
  useCalendarSync()
  const desktop = useIsDesktop()
  return (
    <FirstRun>
      <Routes>
        {/* Full-screen tasks: no tab bar or sidebar */}
        <Route path="/welcome" element={<Onboarding />} />
        <Route path="/outcomes" element={<Outcomes />} />
        <Route path="/evening" element={<Evening />} />
        <Route path="/projects/new" element={<ProjectForm />} />
        <Route path="/people/new" element={<PersonForm />} />
        <Route path="/money/new" element={<TransactionForm />} />
        <Route path="/rules/new" element={<RuleForm />} />
        <Route path="/charter/edit" element={<CharterEdit />} />
        <Route path="/reviews/monthly" element={<MonthlyReview />} />
        <Route path="/reviews/quarterly" element={<QuarterlyReview />} />
        <Route path="/reviews/year" element={<YearReview />} />
        <Route element={<AppShell />}>
          <Route index element={<Today />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/inbox/:id" element={desktop ? <Inbox /> : <InboxItem />} />
          <Route path="/floor" element={<Floor />} />
          <Route path="/recovery/:name" element={<RecoveryPlan />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/people" element={<People />} />
          <Route path="/money" element={<Money />} />
          <Route path="/food" element={<Food />} />
          <Route path="/more" element={<More />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/:id" element={<DomainDetail />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/reviews/weekly" element={<WeeklyReview />} />
          <Route path="/charter" element={<Charter />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Today />} />
        </Route>
      </Routes>
    </FirstRun>
  )
}
