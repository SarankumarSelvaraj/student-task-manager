import { ChartNoAxesCombined, CircleCheck, ListTodo } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LoadingState } from '../components/LoadingState'
import { getErrorMessage } from '../services/api'
import { getAnalytics } from '../services/taskService'
import type { AnalyticsOverview } from '../types/api'
import { formatDate } from '../utils/format'

const colors = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6']

export function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void getAnalytics()
      .then((result) => {
        if (active) setAnalytics(result)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load analytics.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) return <LoadingState label="Calculating your progress…" />
  if (error || !analytics) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
        <p className="font-semibold">Analytics unavailable</p>
        <p className="mt-1">{error || 'No analytics response was received.'}</p>
      </div>
    )
  }

  const statusData = [
    { name: 'Completed', value: analytics.statusDistribution.completed, color: '#10b981' },
    { name: 'In progress', value: analytics.statusDistribution.inProgress, color: '#3b82f6' },
    { name: 'Pending', value: analytics.statusDistribution.pending, color: '#94a3b8' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-indigo-700">Your progress</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Analytics</h1>
        <p className="mt-2 text-sm text-slate-500">Understand your workload and celebrate what you’ve completed.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <ChartNoAxesCombined size={19} />
          </span>
          <p className="mt-4 text-sm text-slate-500">Overall completion</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{analytics.completionPercentage}%</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CircleCheck size={19} />
          </span>
          <p className="mt-4 text-sm text-slate-500">Tasks completed</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{analytics.completedVsPending.completed}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <ListTodo size={19} />
          </span>
          <p className="mt-4 text-sm text-slate-500">Still to do</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{analytics.completedVsPending.pending}</p>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Weekly completion</h2>
          <p className="mt-1 text-xs text-slate-500">Completed tasks each day over the past week</p>
          <div className="mt-4 h-72">
            {analytics.weeklyCompletion.every((day) => day.completed === 0) ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Your completed tasks will appear here.
              </div>
            ) : (
              <ResponsiveContainer height="100%" width="100%">
                <BarChart data={analytics.weeklyCompletion} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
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
                  <Bar dataKey="completed" fill="#4f46e5" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Status breakdown</h2>
          <p className="mt-1 text-xs text-slate-500">A snapshot of your active workload</p>
          <div className="mt-4 flex min-h-72 items-center">
            {analytics.completedVsPending.completed + analytics.completedVsPending.pending === 0 ? (
              <div className="flex h-64 w-full items-center justify-center text-sm text-slate-400">
                Add tasks to see your status breakdown.
              </div>
            ) : (
              <>
                <div className="h-64 min-w-0 flex-1">
                  <ResponsiveContainer height="100%" width="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" innerRadius={62} outerRadius={96} paddingAngle={3}>
                        {statusData.map((item) => <Cell fill={item.color} key={item.name} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="w-36 space-y-3 text-sm">
                  {statusData.map((item) => (
                    <li className="flex items-center gap-2 text-slate-600" key={item.name}>
                      <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="flex-1">{item.name}</span>
                      <span className="font-semibold text-slate-900">{item.value}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Subject distribution</h2>
          <p className="mt-1 text-xs text-slate-500">Tasks grouped by subject</p>
          {analytics.subjectDistribution.length ? (
            <div className="mt-5 space-y-4">
              {analytics.subjectDistribution.map((subject, index) => {
                const maxCount = Math.max(...analytics.subjectDistribution.map((item) => item.count))
                const width = maxCount === 0 ? 0 : (subject.count / maxCount) * 100
                return (
                  <div key={subject.subject}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{subject.subject}</span>
                      <span className="text-slate-500">{subject.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${width}%`, backgroundColor: colors[index % colors.length] }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-400">No subject data yet.</p>
          )}
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">Priority distribution</h2>
          <p className="mt-1 text-xs text-slate-500">How your tasks are prioritized</p>
          <div className="mt-5 space-y-4">
            {(['High', 'Medium', 'Low'] as const).map((priority) => {
              const count = analytics.priorityDistribution.find((item) => item.priority === priority)?.count ?? 0
              const total = analytics.priorityDistribution.reduce((sum, item) => sum + item.count, 0)
              const width = total === 0 ? 0 : (count / total) * 100
              const color = priority === 'High' ? '#f43f5e' : priority === 'Medium' ? '#f59e0b' : '#64748b'
              return (
                <div key={priority}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{priority} priority</span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${width}%`, backgroundColor: color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </article>
      </section>
    </div>
  )
}
