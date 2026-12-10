import type { RequestHandler } from 'express'
import { getAnalyticsOverview } from '../services/analyticsService.js'
import { getAuthenticatedUserId } from '../utils/getAuthenticatedUserId.js'

export const overview: RequestHandler = async (request, response) => {
  const result = await getAnalyticsOverview(getAuthenticatedUserId(request))
  response.status(200).json({ success: true, data: result })
}
