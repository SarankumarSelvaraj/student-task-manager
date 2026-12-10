import {
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { EmptyState } from '../components/EmptyState'
import { LoadingState } from '../components/LoadingState'
import { PriorityBadge, StatusBadge } from '../components/TaskBadges'
import { TaskFormModal } from '../components/TaskFormModal'
import { getErrorMessage } from '../services/api'
import { createTask, deleteTask, getTasks, updateTask } from '../services/taskService'
import type { Task, TaskCategory, TaskInput, TaskListResult, TaskStatus } from '../types/api'
import { formatDate } from '../utils/format'

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div className="relative min-w-0">
      <select
        aria-label={label}
        className="w-full min-w-0 appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-600 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        size={16}
        strokeWidth={1.8}
      />
    </div>
  )
}

export function TaskManagerPage({ category }: { category: TaskCategory }) {
  const isAssignmentPage = category === 'Assignment'
  const [searchParams, setSearchParams] = useSearchParams()
  const [result, setResult] = useState<TaskListResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<TaskStatus | ''>('')
  const [priority, setPriority] = useState('')
  const [subject, setSubject] = useState('')
  const [order, setOrder] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getTasks({
        category,
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: status || undefined,
        priority: priority ? (priority as Task['priority']) : undefined,
        subject: subject.trim() || undefined,
        sortBy: 'dueDate',
        order,
      })
      setResult(data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load your list.'))
    } finally {
      setLoading(false)
    }
  }, [category, order, page, priority, search, status, subject])

  useEffect(() => {
    const timer = window.setTimeout(() => void loadItems(), 250)
    return () => window.clearTimeout(timer)
  }, [loadItems])

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditingTask(null)
      setFormOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const openNewForm = () => {
    setEditingTask(null)
    setFormOpen(true)
  }

  const saveItem = async (input: TaskInput) => {
    try {
      if (editingTask) {
        await updateTask(editingTask._id, input)
        toast.success(`${category} updated.`)
      } else {
        await createTask(input)
        toast.success(`${category} added.`)
        setPage(1)
      }
      setFormOpen(false)
      setEditingTask(null)
      await loadItems()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, `Could not save this ${category.toLowerCase()}.`))
    }
  }

  const removeItem = async (task: Task) => {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return

    try {
      await deleteTask(task._id)
      toast.success(`${category} deleted.`)
      if (result && result.items.length === 1 && page > 1) setPage((current) => current - 1)
      else await loadItems()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, `Could not delete this ${category.toLowerCase()}.`))
    }
  }

  const markCompleted = async (task: Task) => {
    try {
      await updateTask(task._id, { status: 'Completed' })
      toast.success('Marked as completed.')
      await loadItems()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not update task status.'))
    }
  }

  const title = isAssignmentPage ? 'Assignments' : 'My tasks'
  const subtitle = isAssignmentPage
    ? 'Keep coursework and submission dates organized.'
    : 'A focused list of everything you need to get done.'

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-700">Your workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          onClick={openNewForm}
          type="button"
        >
          <Plus size={17} /> Add {isAssignmentPage ? 'assignment' : 'task'}
        </button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(2,minmax(145px,1fr))_minmax(160px,1fr)_minmax(190px,1fr)]">
          <label className="relative block">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              aria-label="Search by title"
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search title…"
              value={search}
            />
          </label>
          <FilterSelect
            label="Filter by status"
            onChange={(value) => {
              setStatus(value as TaskStatus | '')
              setPage(1)
            }}
            value={status}
          >
            <option value="">All statuses</option>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </FilterSelect>
          <FilterSelect
            label="Filter by priority"
            onChange={(value) => {
              setPriority(value)
              setPage(1)
            }}
            value={priority}
          >
            <option value="">All priorities</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </FilterSelect>
          <input
            aria-label="Filter by subject"
            className="min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-400"
            onChange={(event) => {
              setSubject(event.target.value)
              setPage(1)
            }}
            placeholder="Subject…"
            value={subject}
          />
          <FilterSelect
            label="Sort due date"
            onChange={(value) => setOrder(value as 'asc' | 'desc')}
            value={order}
          >
            <option value="asc">Nearest deadline</option>
            <option value="desc">Farthest deadline</option>
          </FilterSelect>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            {result?.pagination.total ?? 0} {isAssignmentPage ? 'assignments' : 'tasks'}
          </span>
          <button
            className="font-medium text-indigo-700 hover:text-indigo-900"
            onClick={() => {
              setSearch('')
              setStatus('')
              setPriority('')
              setSubject('')
              setOrder('asc')
              setPage(1)
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      </section>

      {loading ? (
        <LoadingState label={`Loading ${title.toLowerCase()}…`} />
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">Could not load {title.toLowerCase()}</p>
          <p className="mt-1">{error}</p>
          <button
            className="mt-3 rounded-md bg-white px-3 py-2 font-semibold text-rose-700 shadow-sm"
            onClick={() => void loadItems()}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : result?.items.length ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.02]">
          <div className="divide-y divide-slate-100">
            {result.items.map((task) => (
              <article className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5" key={task._id}>
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    isAssignmentPage ? 'bg-violet-50 text-violet-700' : 'bg-indigo-50 text-indigo-700'
                  }`}
                >
                  {isAssignmentPage ? <BookOpenCheck size={19} /> : <ListTodo size={19} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">{task.title}</h2>
                    {task.isOverdue ? (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                        Overdue
                      </span>
                    ) : task.isDueSoon ? (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                        Due soon
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                    {task.description || `${task.subject} · ${task.category}`}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    <span className="text-xs text-slate-500">{task.subject}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-0 sm:pt-0">
                  <div className="text-sm sm:text-right">
                    <p className="text-xs text-slate-400">Due date</p>
                    <p className={`mt-1 font-medium ${task.isOverdue ? 'text-rose-600' : 'text-slate-700'}`}>
                      {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {task.status !== 'Completed' ? (
                      <button
                        aria-label={`Mark ${task.title} complete`}
                        className="rounded-lg p-2 text-emerald-700 transition hover:bg-emerald-50"
                        onClick={() => void markCompleted(task)}
                        title="Mark complete"
                        type="button"
                      >
                        <Check size={17} />
                      </button>
                    ) : null}
                    <button
                      aria-label={`Edit ${task.title}`}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-700"
                      onClick={() => {
                        setEditingTask(task)
                        setFormOpen(true)
                      }}
                      title="Edit"
                      type="button"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      aria-label={`Delete ${task.title}`}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => void removeItem(task)}
                      title="Delete"
                      type="button"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {result.pagination.pages > 1 ? (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
              <p className="text-xs text-slate-500">
                Page {result.pagination.page} of {result.pagination.pages}
              </p>
              <div className="flex gap-2">
                <button
                  aria-label="Previous page"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  type="button"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  aria-label="Next page"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
                  disabled={page >= result.pagination.pages}
                  onClick={() => setPage((current) => current + 1)}
                  type="button"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <EmptyState
          action={
            <button
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              onClick={openNewForm}
              type="button"
            >
              <Plus size={16} /> Add {isAssignmentPage ? 'assignment' : 'task'}
            </button>
          }
          description={
            search || status || priority || subject
              ? 'Try adjusting your filters to find what you’re looking for.'
              : `Add your first ${isAssignmentPage ? 'assignment' : 'task'} to keep it on your radar.`
          }
          title={search || status || priority || subject ? 'No matching items' : `No ${title.toLowerCase()} yet`}
        />
      )}

      {formOpen ? (
        <TaskFormModal
          category={category}
          onClose={() => {
            setFormOpen(false)
            setEditingTask(null)
          }}
          onSubmit={saveItem}
          task={editingTask}
        />
      ) : null}
    </div>
  )
}
