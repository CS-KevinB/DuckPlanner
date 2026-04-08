/**
 * types.tsx - types for the frontend
 */
export type AuthContextProps = {
  session: Session | null
  isLoading: boolean
}

export type User = {
  id: string
  createdAt: Date
  updatedAt: Date
  email: string
  emailVerified: boolean
  phoneNumber?: string | null
  name: string
  lastName?: string | null
  image?: string | null | undefined
}

export type UserPatch = {
  name: string | null
  email: string | null
  lastName?: string | null
  phoneNumber?: string | null
  image?: string | null | undefined
  password?: string | null | undefined
}

export type Session = {
  id: string
  createdAt: Date
  updatedAt: Date
  userId: string
  expiresAt: Date
  token: string
  ipAddress?: string | null
  userAgent?: string | null
}

export type Preferences = {
  transportation?: string
  budget?: string
  foods?: string[] | undefined
  activities?: string[] | undefined
  rooms?: string[] | undefined
}

export type UserPreferences = {
  userId: string
  user: User
  type: string
  value: string
  createdAt: Date
  updatedAt: Date
}
