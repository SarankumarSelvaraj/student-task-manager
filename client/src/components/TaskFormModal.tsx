import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Task, TaskCategory, TaskInput } from '../types/api'
import { dateInputValue } from '../utils/format'

const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Enter a task title.').max(160),
  description: z.string().max(4000),
  subject: z.string().trim().min(1, 'Enter a subject.').max(100),
  dueDate: z.string().min(1, 'Choose a due date.'),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['Pending', 'In Progress', 'Completed']),
})

type TaskFormValues = z.infer<typeof taskFormSchema>

const fieldClass =
  'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100'

export function TaskFormModal({
  task,
  category,
  onClose,
  onSubmit,
}: {
  task: Task | null
  category: TaskCategory
  onClose: () => void
  onSubmit: (input: TaskInput) => Promise<void>
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      subject: '',
      dueDate: '',
      priority: 'Medium',
      status: 'Pending',
    },
  })

  useEffect(() => {
    reset(
      task
        ? {
            title: task.title,
            description: task.description,
            subject: task.subject,
            dueDate: dateInputValue(task.dueDate),
            priority: task.priority,
            status: task.status,
          }
        : {
            title: '',
            description: '',
            subject: '',
            dueDate: '',
            priority: 'Medium',
            status: 'Pending',
          },
    )
  }, [reset, task])

  const submit = handleSubmit(async (values) => {
    await onSubmit({ ...values, category })
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose()
      }}
    >
      <section
        aria-labelledby="task-form-title"
        aria-modal="true"
        className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl sm:p-8"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-indigo-700">
              {category === 'Assignment' ? 'Academic work' : 'Your task list'}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900" id="task-form-title">
              {task ? 'Edit item' : `Add ${category.toLowerCase()}`}
            </h2>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <form className="space-y-4" onSubmit={(event) => void submit(event)}>
          <label className="block text-sm font-medium text-slate-700">
            Title
            <input className={fieldClass} placeholder="e.g. Complete biology lab report" {...register('title')} />
            {errors.title ? <span className="mt-1 block text-xs text-rose-600">{errors.title.message}</span> : null}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Subject
              <input className={fieldClass} placeholder="e.g. Biology" {...register('subject')} />
              {errors.subject ? <span className="mt-1 block text-xs text-rose-600">{errors.subject.message}</span> : null}
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Due date
              <input className={fieldClass} type="date" {...register('dueDate')} />
              {errors.dueDate ? <span className="mt-1 block text-xs text-rose-600">{errors.dueDate.message}</span> : null}
            </label>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Description <span className="font-normal text-slate-400">(optional)</span>
            <textarea
              className={`${fieldClass} min-h-24 resize-y`}
              placeholder="Add a few helpful details…"
              {...register('description')}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Priority
              <select className={fieldClass} {...register('priority')}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Status
              <select className={fieldClass} {...register('status')}>
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              disabled={isSubmitting}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Saving…' : task ? 'Save changes' : `Add ${category.toLowerCase()}`}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
