import bcrypt from 'bcrypt'
import { UserModel } from '../models/User.js'
import { ApiError } from '../utils/apiError.js'
import type { ChangePasswordInput, UpdateProfileInput } from '../validators/userSchemas.js'
import { toPublicUser } from './authService.js'

export async function getProfile(userId: string) {
  const user = await UserModel.findById(userId)

  if (!user) {
    throw new ApiError(404, 'Student profile was not found.')
  }

  return toPublicUser(user)
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const user = await UserModel.findById(userId)

  if (!user) {
    throw new ApiError(404, 'Student profile was not found.')
  }

  if (input.name !== undefined) user.name = input.name
  if (input.email !== undefined) user.email = input.email.toLowerCase()

  await user.save()
  return toPublicUser(user)
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  const user = await UserModel.findById(userId).select('+password')

  if (!user) {
    throw new ApiError(404, 'Student profile was not found.')
  }

  if (!(await bcrypt.compare(input.currentPassword, user.password))) {
    throw new ApiError(400, 'Current password is incorrect.')
  }

  user.password = await bcrypt.hash(input.newPassword, 12)
  await user.save()
}
