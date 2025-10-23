import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  basePath: '/api/auth',
  trustedOrigins: ['http://localhost:3000', 'http://localhost:3000/trips'],
})

export const { signIn, signUp, useSession } = authClient
