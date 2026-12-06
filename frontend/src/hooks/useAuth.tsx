import { useState, useEffect, createContext, useContext, useCallback, type ReactNode } from 'react'
import type { User } from '../types'
import { authApi } from '../services/api'

interface AuthContextType {
  user:     User | null
  token:    string | null
  loading:  boolean
  login:    (email: string, password: string) => Promise<void>
  logout:   () => void
  isAdmin:  boolean
}

export const AuthContext = createContext<AuthContextType | null>(null)

export function useAuthProvider(): AuthContextType {
  const [user,    setUser]    = useState<User | null>(null)
  const [token,   setToken]   = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('ev_token')
    const storedUser  = localStorage.getItem('ev_user')
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('ev_token')
        localStorage.removeItem('ev_user')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await authApi.login(email, password)
    localStorage.setItem('ev_token', data.token)
    localStorage.setItem('ev_user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('ev_token')
    localStorage.removeItem('ev_user')
    setToken(null)
    setUser(null)
    window.location.href = '/admin'
  }, [])

  const isAdmin = user?.role === 'super_admin'

  return { user, token, loading, login, logout, isAdmin }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const value = useAuthProvider()
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
