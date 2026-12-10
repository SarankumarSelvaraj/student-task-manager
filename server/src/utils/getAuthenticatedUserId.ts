import type { Request } from 'express'
import { ApiError } from './apiError.js'

export function getAuthenticatedUserId(request: Request): string {
  if (!request.userId) {
    throw new ApiError(401, 'Authentication is required.')
  }

  return request.userId
}
