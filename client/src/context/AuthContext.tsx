import axios from 'axios'
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import toast from 'react-hot-toast'
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  type Credentials,
  type RegistrationInput,
} from '../services/authService'
import { getErrorMessage } from '../services/api'
import type { User } from '../types/api'
import { AuthContext } from './AuthContextDefinition'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const loadCurrentUser = useCallback(async () => {
    try {
      setUser(await getCurrentUser())
    } catch (error) {
      setUser(null)
      if (!(axios.isAxiosError(error) && error.response?.status === 401)) {
        toast.error(getErrorMessage(error, 'Could not connect to the server.'), {
          id: 'auth-session-restore',
        })
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCurrentUser()
  }, [loadCurrentUser])

  const login = async (input: Credentials) => {
    setUser(await loginRequest(input))
  }

  const register = async (input: RegistrationInput) => {
    setUser(await registerRequest(input))
  }

  const logout = async () => {
    await logoutRequest()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser: setUser }}>
      {children}
    </AuthContext.Provider>
  )
}
