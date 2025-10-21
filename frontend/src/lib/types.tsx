export type AuthContextProps = {
  session: Session | null
  user: User | null
  isLoading: boolean
}

export type User = {
  id: string
  createdAt: Date
  updatedAt: Date
  email: string
  emailVerified: boolean
  name: string
  image?: string | null | undefined
}

export type Session = {
  id: string
  createdAt: Date
  updatedAt: Date
  userId: string
  expiresAt: Date
  token: string
  ipAddress?: string | null | undefined
  userAgent?: string | null | undefined
}
