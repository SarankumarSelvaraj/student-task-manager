import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { UserModel, type UserDocument } from '../models/User.js'
import type { LoginInput, RegisterInput } from '../validators/authSchemas.js'

const SALT_ROUNDS = 12

export function toPublicUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function createAuthToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: '7d',
  })
}

export async function registerStudent(input: RegisterInput) {
  const password = await bcrypt.hash(input.password, SALT_ROUNDS)
  const user = await UserModel.create({
    name: input.name,
    email: input.email.toLowerCase(),
    password,
  })

  return {
    user: toPublicUser(user),
    token: createAuthToken(user._id.toString()),
  }
}

export async function loginStudent(input: LoginInput) {
  const user = await UserModel.findOne({ email: input.email.toLowerCase() }).select('+password')

  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    return null
  }

  return {
    user: toPublicUser(user),
    token: createAuthToken(user._id.toString()),
  }
}

export async function findPublicUserById(userId: string) {
  const user = await UserModel.findById(userId)
  return user ? toPublicUser(user) : null
}
