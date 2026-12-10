import type { RequestHandler } from 'express'
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
} from '../services/taskService.js'
import { getAuthenticatedUserId } from '../utils/getAuthenticatedUserId.js'
import { getRequiredRouteParam } from '../utils/getRequiredRouteParam.js'
import {
  createTaskSchema,
  taskListQuerySchema,
  updateTaskSchema,
} from '../validators/taskSchemas.js'

export const create: RequestHandler = async (request, response) => {
  const task = await createTask(
    getAuthenticatedUserId(request),
    createTaskSchema.parse(request.body),
  )

  response.status(201).json({
    success: true,
    data: { task },
  })
}

export const getAll: RequestHandler = async (request, response) => {
  const result = await listTasks(
    getAuthenticatedUserId(request),
    taskListQuerySchema.parse(request.query),
  )

  response.status(200).json({
    success: true,
    data: result,
  })
}

export const getById: RequestHandler = async (request, response) => {
  const task = await getTaskById(
    getAuthenticatedUserId(request),
    getRequiredRouteParam(request, 'id'),
  )

  response.status(200).json({
    success: true,
    data: { task },
  })
}

export const update: RequestHandler = async (request, response) => {
  const task = await updateTask(
    getAuthenticatedUserId(request),
    getRequiredRouteParam(request, 'id'),
    updateTaskSchema.parse(request.body),
  )

  response.status(200).json({
    success: true,
    data: { task },
  })
}

export const deleteById: RequestHandler = async (request, response) => {
  const result = await deleteTask(
    getAuthenticatedUserId(request),
    getRequiredRouteParam(request, 'id'),
  )

  response.status(200).json({
    success: true,
    data: result,
  })
}
