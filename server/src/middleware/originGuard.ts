import type { RequestHandler } from 'express'
import { env } from '../config/env.js'
import { ApiError } from '../utils/apiError.js'

export const originGuard: RequestHandler = (request, _response, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return next()
  }

  const origin = request.get('origin')

  if (origin && origin !== env.CLIENT_ORIGIN) {
    return next(new ApiError(403, 'Request origin is not allowed.'))
  }

  return next()
}
