import type { RequestHandler } from 'express'
import { env } from '../config/env.js'
import { registerStudent, loginStudent, findPublicUserById } from '../services/authService.js'
import { AUTH_COOKIE_NAME, AUTH_TOKEN_TTL_MS } from '../utils/constants.js'
import { ApiError } from '../utils/apiError.js'
import { getAuthenticatedUserId } from '../utils/getAuthenticatedUserId.js'
import { loginSchema, registerSchema } from '../validators/authSchemas.js'

function setAuthCookie(response: Parameters<RequestHandler>[1], token: string): void {
  response.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: AUTH_TOKEN_TTL_MS,
  })
}

export const register: RequestHandler = async (request, response) => {
  const result = await registerStudent(registerSchema.parse(request.body))
  setAuthCookie(response, result.token)
  response.status(201).json({
    success: true,
    data: { user: result.user },
  })
}

export const login: RequestHandler = async (request, response) => {
  const result = await loginStudent(loginSchema.parse(request.body))

  if (!result) {
    throw new ApiError(401, 'Email or password is incorrect.')
  }

  setAuthCookie(response, result.token)
  response.status(200).json({
    success: true,
    data: { user: result.user },
  })
}

export const logout: RequestHandler = (_request, response) => {
  response.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })
  response.status(200).json({
    success: true,
    data: { message: 'Logged out successfully.' },
  })
}

export const getCurrentUser: RequestHandler = async (request, response) => {
  const user = await findPublicUserById(getAuthenticatedUserId(request))

  if (!user) {
    throw new ApiError(401, 'Authentication is no longer valid.')
  }

  response.status(200).json({
    success: true,
    data: { user },
  })
}
