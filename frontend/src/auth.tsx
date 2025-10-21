import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import { useSession } from './lib/auth-client'
import { AuthContextProps, Session, User } from './lib/types'

const AuthContext = createContext<AuthContextProps | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data, isPending } = useSession()

  return (
    <AuthContext.Provider
      value={{
        isLoading: isPending,
        session: data?.session ?? null,
        user: data?.user ?? null,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
