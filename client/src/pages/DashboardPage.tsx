import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  CircleDashed,
  Clock3,
  ListTodo,
  Plus,
  Target,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { LoadingState } from '../components/LoadingState'
import { StatusBadge } from '../components/TaskBadges'
import { useAuth } from '../hooks/useAuth'
import { getAnalytics, getDashboardStats, getRecentTasks, getUpcomingTasks } from '../services/taskService'
import { getErrorMessage } from '../services/api'
import type { AnalyticsOverview, DashboardStats, Task } from '../types/api'
import { formatDate } from '../utils/format'

const chartColors = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6']

function SubjectTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload?: { subject: string; count: number }; color?: string }>
}) {
  const subject = payload?.[0]?.payload
  if (!active || !subject) return null

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="max-w-48 truncate text-xs font-semibold text-slate-800">{subject.subject}</p>
      <p className="mt-1 text-xs text-slate-500">
        <span className="font-semibold text-slate-800">{subject.count}</span>{' '}
        {subject.count === 1 ? 'task' : 'tasks'}
      </p>
    </div>
  )
}

function StatCard({
  label,
  value,
  helper,
  Icon,
  tint,
}: {
  label: string
  value: string | number
  helper: string
  Icon: typeof ListTodo
  tint: string
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className={`flex size-10 items-center justify-center rounded-xl ${tint}`}>
          <Icon aria-hidden="true" size={20} />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{helper}</p>
    </article>
  )
}

function TaskLine({ task }: { task: Task }) {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
          task.category === 'Assignment'
            ? 'bg-violet-50 text-violet-700'
            : 'bg-indigo-50 text-indigo-700'
        }`}
      >
        {task.category === 'Assignment' ? <BookOpenCheck size={17} /> : <ListTodo size={17} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">{task.title}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{task.subject}</p>
      </div>
      <div className="hidden sm:block">
        <StatusBadge status={task.status} />
      </div>
      <div className="min-w-20 text-right">
        <p className={`text-xs font-medium ${task.isOverdue ? 'text-rose-600' : 'text-slate-500'}`}>
          {task.isOverdue ? 'Overdue' : formatDate(task.dueDate, { year: undefined })}
        </p>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null)
  const [upcoming, setUpcoming] = useState<Task[]>([])
  const [recent, setRecent] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const [nextStats, nextAnalytics, nextUpcoming, nextRecent] = await Promise.all([
        getDashboardStats(),
        getAnalytics(),
        getUpcomingTasks(),
        getRecentTasks(),
      ])
      setStats(nextStats)
      setAnalytics(nextAnalytics)
      setUpcoming(nextUpcoming)
      setRecent(nextRecent)
    } catch (requestError) {
      const message = getErrorMessage(requestError, 'Could not load your dashboard.')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  if (loading) return <LoadingState label="Gathering your study overview…" />

  if (error || !stats || !analytics) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
        <p className="font-semibold">Dashboard unavailable</p>
        <p className="mt-1">{error || 'The dashboard data could not be loaded.'}</p>
        <button
          className="mt-3 rounded-md bg-white px-3 py-2 font-semibold text-rose-700 shadow-sm"
          onClick={() => void loadDashboard()}
          type="button"
        >
          Try again
        </button>
      </div>
    )
  }

  const cards = [
    { label: 'Total tasks', value: stats.total, helper: 'Across your coursework', Icon: ListTodo, tint: 'bg-indigo-50 text-indigo-700' },
    { label: 'Pending', value: stats.pending, helper: 'Ready to get started', Icon: CircleDashed, tint: 'bg-slate-100 text-slate-600' },
    { label: 'In progress', value: stats.inProgress, helper: 'Currently underway', Icon: Clock3, tint: 'bg-blue-50 text-blue-700' },
    { label: 'Completed', value: stats.completed, helper: 'Work you have finished', Icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Overdue', value: stats.overdue, helper: 'Past their due date', Icon: ArrowDownRight, tint: 'bg-rose-50 text-rose-700' },
  ]
  const subjectTaskTotal = analytics.subjectDistribution.reduce((total, item) => total + item.count, 0)

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-700">Your study space</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Good to see you, {user?.name.split(' ')[0]}.
          </h1>
          <p className="mt-2 text-sm text-slate-500">Here’s a clear view of what needs your attention.</p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          onClick={() => navigate('/tasks?add=1')}
          type="button"
        >
          <Plus size={17} /> Quick add task
        </button>
      </div>

      <section aria-label="Task statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ label, value, helper, Icon, tint }) => (
          <StatCard helper={helper} Icon={Icon} key={label} label={label} tint={tint} value={value} />
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Weekly productivity</h2>
              <p className="mt-1 text-xs text-slate-500">Tasks completed over the last seven days</p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <ArrowUpRight size={14} /> {stats.completionPercentage}% complete
            </span>
          </div>
          <div className="mt-5 h-64">
            {analytics.weeklyCompletion.every((day) => day.completed === 0) ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Completed tasks will appear here as you make progress.
              </div>
            ) : (
              <ResponsiveContainer height="100%" width="100%">
                <AreaChart data={analytics.weeklyCompletion} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="completedFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef2f7" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    axisLine={false}
                    dataKey="date"
                    tickFormatter={(value: string) =>
                      new Intl.DateTimeFormat('en', { weekday: 'short' }).format(new Date(`${value}T00:00:00`))
                    }
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    labelFormatter={(value) => formatDate(String(value))}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Area dataKey="completed" fill="url(#completedFill)" stroke="#4f46e5" strokeWidth={2.5} type="monotone" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <div>
            <h2 className="font-semibold text-slate-900">Tasks by subject</h2>
            <p className="mt-1 text-xs text-slate-500">Where your workload is focused</p>
          </div>
          {analytics.subjectDistribution.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              Add tasks to see your subject breakdown.
            </div>
          ) : (
            <div className="flex h-64 items-center gap-2">
              <div className="h-full min-w-0 flex-1">
                <div className="relative h-full">
                  <ResponsiveContainer height="100%" width="100%">
                    <PieChart>
                      <Pie
                        cx="50%"
                        cy="50%"
                        data={analytics.subjectDistribution}
                        dataKey="count"
                        innerRadius={54}
                        nameKey="subject"
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {analytics.subjectDistribution.map((subject, index) => (
                          <Cell fill={chartColors[index % chartColors.length]} key={subject.subject} />
                        ))}
                      </Pie>
                      <Tooltip content={<SubjectTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold tracking-tight text-slate-900">
                      {subjectTaskTotal}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {subjectTaskTotal === 1 ? 'task' : 'tasks'}
                    </span>
                  </div>
                </div>
              </div>
              <ul className="max-h-48 w-36 space-y-2 overflow-y-auto text-xs">
                {analytics.subjectDistribution.map((subject, index) => (
                  <li className="flex items-center gap-2 text-slate-600" key={subject.subject}>
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: chartColors[index % chartColors.length] }}
                    />
                    <span className="min-w-0 flex-1 truncate" title={subject.subject}>
                      {subject.subject}
                    </span>
                    <span className="font-semibold text-slate-800">{subject.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Upcoming deadlines</h2>
              <p className="mt-1 text-xs text-slate-500">The next items on your schedule</p>
            </div>
            <Link className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900" to="/tasks">
              View tasks <ArrowRight size={14} />
            </Link>
          </div>
          {upcoming.length ? (
            <div className="divide-y divide-slate-100">
              {upcoming.slice(0, 5).map((task) => <TaskLine key={task._id} task={task} />)}
            </div>
          ) : (
            <EmptyState
              action={
                <button
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  onClick={() => navigate('/tasks?add=1')}
                  type="button"
                >
                  Add a task
                </button>
              }
              description="When you add tasks with due dates, they’ll show up here."
              title="Nothing coming up"
            />
          )}
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Recently added</h2>
              <p className="mt-1 text-xs text-slate-500">Your latest tasks and assignments</p>
            </div>
            <Target className="text-indigo-600" size={19} />
          </div>
          {recent.length ? (
            <div className="divide-y divide-slate-100">
              {recent.slice(0, 5).map((task) => <TaskLine key={task._id} task={task} />)}
            </div>
          ) : (
            <EmptyState
              description="Create your first task to start tracking your progress."
              title="Your task list is clear"
            />
          )}
        </article>
      </section>
    </div>
  )
}
