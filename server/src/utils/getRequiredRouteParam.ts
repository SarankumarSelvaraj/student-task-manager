import type { Request } from 'express'
import { ApiError } from './apiError.js'

export function getRequiredRouteParam(request: Request, name: string): string {
  const value = request.params[name]

  if (typeof value !== 'string') {
    throw new ApiError(400, `Route parameter "${name}" is invalid.`)
  }

  return value
}
