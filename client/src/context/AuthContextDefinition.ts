import { createContext } from 'react'
import type { User } from '../types/api'
import type { Credentials, RegistrationInput } from '../services/authService'

export interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (input: Credentials) => Promise<void>
  register: (input: RegistrationInput) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
