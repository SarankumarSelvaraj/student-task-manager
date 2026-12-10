import { Router } from 'express'
import { get, update, updatePassword } from '../controllers/userController.js'
import { requireAuth } from '../middleware/auth.js'

export const userRoutes = Router()

userRoutes.use(requireAuth)
userRoutes.get('/profile', get)
userRoutes.put('/profile', update)
userRoutes.put('/change-password', updatePassword)
