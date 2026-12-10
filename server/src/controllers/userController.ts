import type { RequestHandler } from 'express'
import { changePassword, getProfile, updateProfile } from '../services/userService.js'
import { getAuthenticatedUserId } from '../utils/getAuthenticatedUserId.js'
import { changePasswordSchema, updateProfileSchema } from '../validators/userSchemas.js'

export const get: RequestHandler = async (request, response) => {
  const user = await getProfile(getAuthenticatedUserId(request))
  response.status(200).json({ success: true, data: { user } })
}

export const update: RequestHandler = async (request, response) => {
  const user = await updateProfile(
    getAuthenticatedUserId(request),
    updateProfileSchema.parse(request.body),
  )

  response.status(200).json({ success: true, data: { user } })
}

export const updatePassword: RequestHandler = async (request, response) => {
  await changePassword(
    getAuthenticatedUserId(request),
    changePasswordSchema.parse(request.body),
  )

  response.status(200).json({
    success: true,
    data: { message: 'Password changed successfully.' },
  })
}
