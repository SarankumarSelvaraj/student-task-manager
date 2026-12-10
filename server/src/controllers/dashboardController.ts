import type { RequestHandler } from 'express'
import {
  getDashboardStats,
  getRecentTasks,
  getUpcomingTasks,
} from '../services/dashboardService.js'
import { getAuthenticatedUserId } from '../utils/getAuthenticatedUserId.js'

export const stats: RequestHandler = async (request, response) => {
  const result = await getDashboardStats(getAuthenticatedUserId(request))
  response.status(200).json({ success: true, data: result })
}

export const upcoming: RequestHandler = async (request, response) => {
  const tasks = await getUpcomingTasks(getAuthenticatedUserId(request))
  response.status(200).json({ success: true, data: { tasks } })
}

export const recent: RequestHandler = async (request, response) => {
  const tasks = await getRecentTasks(getAuthenticatedUserId(request))
  response.status(200).json({ success: true, data: { tasks } })
}
