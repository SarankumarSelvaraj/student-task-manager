import type { ErrorRequestHandler } from 'express'
import { Error as MongooseError } from 'mongoose'
import { ZodError } from 'zod'
import { ApiError } from '../utils/apiError.js'

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  let statusCode = 500
  let message = 'An unexpected server error occurred.'
  let details: unknown

  if (error instanceof ApiError) {
    statusCode = error.statusCode
    message = error.message
    details = error.details
  } else if (error instanceof ZodError) {
    statusCode = 400
    message = 'Request validation failed.'
    details = error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
  } else if (error instanceof MongooseError.ValidationError) {
    statusCode = 400
    message = 'Database validation failed.'
  } else if (error instanceof MongooseError.CastError) {
    statusCode = 400
    message = 'A request value has an invalid format.'
  } else if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  ) {
    statusCode = error.status
    message = statusCode === 413 ? 'Request body is too large.' : 'Request body could not be parsed.'
  } else if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 11000
  ) {
    statusCode = 409
    message = 'A record with that unique value already exists.'
  }

  if (statusCode >= 500) {
    console.error('Unhandled API error:', error)
  }

  response.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(details ? { details } : {}),
    },
  })
}
