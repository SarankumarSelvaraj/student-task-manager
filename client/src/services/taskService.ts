import { api } from './api'
import type {
  AnalyticsOverview,
  ApiResponse,
  DashboardStats,
  Task,
  TaskInput,
  TaskListQuery,
  TaskListResult,
} from '../types/api'

export async function getTasks(query: TaskListQuery = {}): Promise<TaskListResult> {
  const response = await api.get<ApiResponse<TaskListResult>>('/tasks', { params: query })
  return response.data.data
}

export async function getAllTasks(category?: TaskListQuery['category']): Promise<Task[]> {
  const allTasks: Task[] = []
  let page = 1
  let pages = 1

  do {
    const result = await getTasks({ page, limit: 100, category, sortBy: 'dueDate' })
    allTasks.push(...result.items)
    pages = result.pagination.pages
    page += 1
  } while (page <= pages)

  return allTasks
}

export async function createTask(input: TaskInput): Promise<Task> {
  const response = await api.post<ApiResponse<{ task: Task }>>('/tasks', input)
  return response.data.data.task
}

export async function updateTask(id: string, input: Partial<TaskInput>): Promise<Task> {
  const response = await api.put<ApiResponse<{ task: Task }>>(`/tasks/${id}`, input)
  return response.data.data.task
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`)
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats')
  return response.data.data
}

export async function getUpcomingTasks(): Promise<Task[]> {
  const response = await api.get<ApiResponse<{ tasks: Task[] }>>('/dashboard/upcoming')
  return response.data.data.tasks
}

export async function getRecentTasks(): Promise<Task[]> {
  const response = await api.get<ApiResponse<{ tasks: Task[] }>>('/dashboard/recent')
  return response.data.data.tasks
}

export async function getAnalytics(): Promise<AnalyticsOverview> {
  const response = await api.get<ApiResponse<AnalyticsOverview>>('/analytics/overview')
  return response.data.data
}
