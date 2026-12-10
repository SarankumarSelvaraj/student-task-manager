import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { analyticsRoutes } from './routes/analyticsRoutes.js'
import { authRoutes } from './routes/authRoutes.js'
import { dashboardRoutes } from './routes/dashboardRoutes.js'
import { taskRoutes } from './routes/taskRoutes.js'
import { userRoutes } from './routes/userRoutes.js'
import { ApiError } from './utils/apiError.js'
import { originGuard } from './middleware/originGuard.js'
import { errorHandler } from './middleware/errorHandler.js'

export const app = express()

app.use(helmet())
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(originGuard)

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    success: true,
    data: {
      status: 'ok',
    },
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/users', userRoutes)

app.use((_request, _response, next) => {
  next(new ApiError(404, 'API endpoint was not found.'))
})
app.use(errorHandler)
