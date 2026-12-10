export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'] as const
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const
export const TASK_CATEGORIES = ['Task', 'Assignment'] as const

export const AUTH_COOKIE_NAME = 'student_task_manager_token'
export const AUTH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]
export type TaskCategory = (typeof TASK_CATEGORIES)[number]
