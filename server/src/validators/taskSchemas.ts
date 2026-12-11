import { z } from 'zod'
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants.js'

const dueDateSchema = z
  .union([z.iso.date(), z.iso.datetime()])
  .transform((value) => new Date(value))

const taskFields = {
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(4000).optional(),
  subject: z.string().trim().min(1).max(100).optional(),
  category: z.enum(TASK_CATEGORIES).optional(),
  dueDate: dueDateSchema,
  priority: z.enum(TASK_PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
}

export const createTaskSchema = z.object({
  ...taskFields,
  description: z.string().trim().max(4000).default(''),
  category: z.enum(TASK_CATEGORIES).default('Task'),
  priority: z.enum(TASK_PRIORITIES).default('Medium'),
  status: z.enum(TASK_STATUSES).default('Pending'),
})

export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one task field must be provided.',
  })

export const taskListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  subject: z.string().trim().max(100).optional(),
  category: z.enum(TASK_CATEGORIES).optional(),
  sortBy: z.enum(['dueDate', 'createdAt', 'title']).default('dueDate'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
export type TaskListQuery = z.infer<typeof taskListQuerySchema>
