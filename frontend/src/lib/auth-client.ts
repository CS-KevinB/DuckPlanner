import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: 'http://localhost:5000', //backend server URL
})

export const { signIn, signUp, useSession } = authClient
