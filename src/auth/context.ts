import { createContext } from 'react'
import type { RegisterPayload, User } from '../lib/types'

export interface AuthContextValue {
  token: string | null
  user: User | undefined
  isLoadingUser: boolean
  login: (email: string, password: string) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
