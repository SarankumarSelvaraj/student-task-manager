import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { LoadingState } from '../components/LoadingState'
import { StatusBadge } from '../components/TaskBadges'
import { getErrorMessage } from '../services/api'
import { getAllTasks } from '../services/taskService'
import type { Task } from '../types/api'
import { formatDate } from '../utils/format'

const weekdayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const initialDate = new Date()

function dayKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const todayKey = dayKey(initialDate)

export function CalendarPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedDay, setSelectedDay] = useState(dayKey(initialDate))
  const [visibleMonth, setVisibleMonth] = useState(() => {
    return new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void getAllTasks()
      .then((items) => {
        if (active) setTasks(items)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load calendar tasks.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const calendarDays = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1)
    const offset = (firstDay.getDay() + 6) % 7
    const start = new Date(firstDay)
    start.setDate(firstDay.getDate() - offset)

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      return date
    })
  }, [visibleMonth])

  const tasksByDay = useMemo(() => {
    const grouped = new Map<string, Task[]>()
    for (const task of tasks) {
      const key = task.dueDate.slice(0, 10)
      const existing = grouped.get(key) ?? []
      existing.push(task)
      grouped.set(key, existing)
    }
    return grouped
  }, [tasks])

  const selectedTasks = tasksByDay.get(selectedDay) ?? []
  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(visibleMonth)

  const moveMonth = (amount: number) => {
    const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1)
    setVisibleMonth(nextMonth)
    setSelectedDay(dayKey(nextMonth))
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-indigo-700">Plan ahead</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Calendar</h1>
        <p className="mt-2 text-sm text-slate-500">See tasks and assignment deadlines by date.</p>
      </div>

      {loading ? (
        <LoadingState label="Loading your calendar…" />
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">Calendar unavailable</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.02]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{monthLabel}</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {tasks.length} {tasks.length === 1 ? 'scheduled item' : 'scheduled items'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                onClick={() => moveMonth(-1)}
                type="button"
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                onClick={() => moveMonth(1)}
                type="button"
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
            {weekdayNames.map((day) => (
              <div className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400" key={day}>
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {calendarDays.map((date) => {
              const key = dayKey(date)
              const dayTasks = tasksByDay.get(key) ?? []
              const isCurrentMonth = date.getMonth() === visibleMonth.getMonth()
              const isSelected = key === selectedDay
              const isToday = key === todayKey

              return (
                <button
                  aria-label={`${formatDate(`${key}T00:00:00`)}${dayTasks.length ? `, ${dayTasks.length} items` : ''}`}
                  aria-pressed={isSelected}
                  className={`min-h-[86px] border-b border-r border-slate-100 p-1.5 text-left transition sm:min-h-[112px] sm:p-2 ${
                    isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                  } ${isCurrentMonth ? '' : 'bg-slate-50/50'}`}
                  key={key}
                  onClick={() => setSelectedDay(key)}
                  type="button"
                >
                  <span
                    className={`inline-flex size-7 items-center justify-center rounded-full text-xs font-medium ${
                      isToday
                        ? 'bg-indigo-600 text-white'
                        : isCurrentMonth
                          ? 'text-slate-700'
                          : 'text-slate-300'
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayTasks.slice(0, 2).map((task) => (
                      <span
                        className={`block truncate rounded px-1.5 py-1 text-[10px] font-medium sm:text-[11px] ${
                          task.category === 'Assignment'
                            ? 'bg-violet-100 text-violet-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                        key={task._id}
                      >
                        {task.title}
                      </span>
                    ))}
                    {dayTasks.length > 2 ? (
                      <span className="block px-1 text-[10px] font-medium text-slate-500">
                        +{dayTasks.length - 2} more
                      </span>
                    ) : null}
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {!loading && !error ? (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900">
                {formatDate(`${selectedDay}T00:00:00`, { weekday: 'long', month: 'long', day: 'numeric', year: undefined })}
              </h2>
              <p className="mt-1 text-xs text-slate-500">Tasks scheduled for this date</p>
            </div>
            <div className="flex gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-indigo-500" />Task</span>
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-violet-500" />Assignment</span>
            </div>
          </div>
          {selectedTasks.length ? (
            <div className="divide-y divide-slate-100">
              {selectedTasks.map((task) => (
                <article className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center" key={task._id}>
                  <span className={`size-2 rounded-full ${task.category === 'Assignment' ? 'bg-violet-500' : 'bg-indigo-500'}`} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-800">{task.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{task.subject} · {task.category}</p>
                    {task.description ? <p className="mt-2 text-sm text-slate-600">{task.description}</p> : null}
                  </div>
                  <StatusBadge status={task.status} />
                </article>
              ))}
            </div>
          ) : (
            <EmptyState description="Choose another date or add a task with this due date." title="No items on this date" />
          )}
        </section>
      ) : null}
    </div>
  )
}
