export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'
export type TaskPriority = 'Low' | 'Medium' | 'High'
export type TaskCategory = 'Task' | 'Assignment'

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  _id: string
  title: string
  description: string
  subject: string
  category: TaskCategory
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
  completedAt: string | null
  createdAt: string
  updatedAt: string
  isOverdue: boolean
  isDueSoon: boolean
}

export interface TaskInput {
  title: string
  description: string
  subject: string
  category: TaskCategory
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
}

export interface TaskListQuery {
  page?: number
  limit?: number
  search?: string
  status?: TaskStatus
  priority?: TaskPriority
  subject?: string
  category?: TaskCategory
  sortBy?: 'dueDate' | 'createdAt' | 'title'
  order?: 'asc' | 'desc'
}

export interface TaskListResult {
  items: Task[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface DashboardStats {
  total: number
  pending: number
  inProgress: number
  completed: number
  overdue: number
  completionPercentage: number
}

export interface AnalyticsOverview {
  completionPercentage: number
  completedVsPending: {
    completed: number
    pending: number
  }
  statusDistribution: {
    pending: number
    inProgress: number
    completed: number
  }
  weeklyCompletion: Array<{
    date: string
    completed: number
  }>
  subjectDistribution: Array<{
    subject: string
    count: number
  }>
  priorityDistribution: Array<{
    priority: TaskPriority
    count: number
  }>
}

export interface ApiResponse<T> {
  success: boolean
  data: T
}
