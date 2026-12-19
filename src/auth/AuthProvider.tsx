import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, setUnauthorizedHandler, tokenStorage } from '../lib/api'
import type { RegisterPayload } from '../lib/types'
import { AuthContext } from './context'
import type { AuthContextValue } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => tokenStorage.get())

  const logout = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
    queryClient.clear()
  }, [queryClient])

  // Если сервер ответил 401 (токен истёк или недействителен) — выходим
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const { data: user, isLoading } = useQuery({
    queryKey: ['me', token],
    queryFn: api.me,
    enabled: !!token,
    retry: false,
  })

  const login = useCallback(async (email: string, password: string) => {
    const { access_token } = await api.login(email, password)
    tokenStorage.set(access_token)
    setToken(access_token)
  }, [])

  const register = useCallback(
    async (payload: RegisterPayload) => {
      await api.register(payload)
      await login(payload.email, payload.password)
    },
    [login],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isLoadingUser: !!token && isLoading,
      login,
      register,
      logout,
    }),
    [token, user, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
