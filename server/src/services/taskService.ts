import { Types } from 'mongoose'
import { TaskModel, type TaskDocument } from '../models/Task.js'
import { ApiError } from '../utils/apiError.js'
import { startOfUtcDay } from '../utils/date.js'
import type { TaskCategory, TaskPriority, TaskStatus } from '../utils/constants.js'
import type { CreateTaskInput, TaskListQuery, UpdateTaskInput } from '../validators/taskSchemas.js'

interface TaskListFilter {
  userId: Types.ObjectId
  status?: TaskStatus
  priority?: TaskPriority
  category?: TaskCategory
  subject?: RegExp
  title?: RegExp
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function serializeTask(task: TaskDocument) {
  const data = task.toObject()
  const today = startOfUtcDay()
  const dueSoonLimit = new Date(today)
  dueSoonLimit.setUTCDate(dueSoonLimit.getUTCDate() + 3)
  const isOverdue = task.status !== 'Completed' && task.dueDate < today

  return {
    ...data,
    isOverdue,
    isDueSoon:
      task.status !== 'Completed' &&
      task.dueDate >= today &&
      task.dueDate <= dueSoonLimit,
  }
}

export async function createTask(userId: string, input: CreateTaskInput) {
  const task = await TaskModel.create({
    ...input,
    userId: new Types.ObjectId(userId),
    completedAt: input.status === 'Completed' ? new Date() : null,
  })

  return serializeTask(task)
}

export async function listTasks(userId: string, query: TaskListQuery) {
  const filter: TaskListFilter = { userId: new Types.ObjectId(userId) }

  if (query.status) filter.status = query.status
  if (query.priority) filter.priority = query.priority
  if (query.category) filter.category = query.category
  if (query.subject) filter.subject = new RegExp(escapeRegex(query.subject), 'i')
  if (query.search) filter.title = new RegExp(escapeRegex(query.search), 'i')

  const sortDirection = query.order === 'asc' ? 1 : -1
  const sort: Record<string, 1 | -1> = { [query.sortBy]: sortDirection }
  const skip = (query.page - 1) * query.limit

  const [tasks, total] = await Promise.all([
    TaskModel.find(filter).sort(sort).skip(skip).limit(query.limit),
    TaskModel.countDocuments(filter),
  ])

  return {
    items: tasks.map(serializeTask),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit),
    },
  }
}

export async function getTaskById(userId: string, taskId: string) {
  if (!Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, 'Task ID has an invalid format.')
  }

  const task = await TaskModel.findOne({
    _id: taskId,
    userId: new Types.ObjectId(userId),
  })

  if (!task) {
    throw new ApiError(404, 'Task was not found.')
  }

  return serializeTask(task)
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
  if (!Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, 'Task ID has an invalid format.')
  }

  const task = await TaskModel.findOne({
    _id: taskId,
    userId: new Types.ObjectId(userId),
  })

  if (!task) {
    throw new ApiError(404, 'Task was not found.')
  }

  const previousStatus = task.status
  Object.assign(task, input)

  if (input.status === 'Completed' && previousStatus !== 'Completed') {
    task.completedAt = new Date()
  } else if (input.status && input.status !== 'Completed') {
    task.completedAt = null
  }

  await task.save()
  return serializeTask(task)
}

export async function deleteTask(userId: string, taskId: string) {
  if (!Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, 'Task ID has an invalid format.')
  }

  const task = await TaskModel.findOneAndDelete({
    _id: taskId,
    userId: new Types.ObjectId(userId),
  })

  if (!task) {
    throw new ApiError(404, 'Task was not found.')
  }

  return { id: task._id.toString() }
}
