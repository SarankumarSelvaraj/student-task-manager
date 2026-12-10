import { Router } from 'express'
import { create, deleteById, getAll, getById, update } from '../controllers/taskController.js'
import { requireAuth } from '../middleware/auth.js'

export const taskRoutes = Router()

taskRoutes.use(requireAuth)
taskRoutes.post('/', create)
taskRoutes.get('/', getAll)
taskRoutes.get('/:id', getById)
taskRoutes.put('/:id', update)
taskRoutes.delete('/:id', deleteById)
