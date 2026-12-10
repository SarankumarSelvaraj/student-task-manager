import { Router } from 'express'
import { recent, stats, upcoming } from '../controllers/dashboardController.js'
import { requireAuth } from '../middleware/auth.js'

export const dashboardRoutes = Router()

dashboardRoutes.use(requireAuth)
dashboardRoutes.get('/stats', stats)
dashboardRoutes.get('/upcoming', upcoming)
dashboardRoutes.get('/recent', recent)
