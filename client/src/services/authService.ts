import { api } from './api'
import type { ApiResponse, User } from '../types/api'

interface AuthResult {
  user: User
}

export interface Credentials {
  email: string
  password: string
}

export interface RegistrationInput extends Credentials {
  name: string
}

export async function register(input: RegistrationInput): Promise<User> {
  const response = await api.post<ApiResponse<AuthResult>>('/auth/register', input)
  return response.data.data.user
}

export async function login(input: Credentials): Promise<User> {
  const response = await api.post<ApiResponse<AuthResult>>('/auth/login', input)
  return response.data.data.user
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<ApiResponse<AuthResult>>('/auth/me')
  return response.data.data.user
}

export async function updateProfile(input: Pick<User, 'name' | 'email'>): Promise<User> {
  const response = await api.put<ApiResponse<AuthResult>>('/users/profile', input)
  return response.data.data.user
}

export async function changePassword(input: {
  currentPassword: string
  newPassword: string
}): Promise<void> {
  await api.put('/users/change-password', input)
}
