import type { RequestHandler } from 'express'
import { Types } from 'mongoose'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AUTH_COOKIE_NAME } from '../utils/constants.js'
import { ApiError } from '../utils/apiError.js'

export const requireAuth: RequestHandler = (request, _response, next) => {
  const token: unknown = request.cookies[AUTH_COOKIE_NAME]

  if (typeof token !== 'string') {
    return next(new ApiError(401, 'Authentication is required.'))
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET)

    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !Types.ObjectId.isValid(payload.sub)
    ) {
      return next(new ApiError(401, 'Authentication is required.'))
    }

    request.userId = payload.sub
    return next()
  } catch {
    return next(new ApiError(401, 'Authentication is required.'))
  }
}
