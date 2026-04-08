/**
 * auth.tsx - auth provider
 */
import { createContext, ReactNode, useContext } from 'react'
import { useSession } from './lib/auth-client'
import { AuthContextProps } from './lib/types'

const AuthContext = createContext<AuthContextProps | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data, isPending } = useSession()
  return (
    <AuthContext.Provider
      value={{
        isLoading: isPending,
        session: data?.session ?? null,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// useAuth - use auth hook
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
