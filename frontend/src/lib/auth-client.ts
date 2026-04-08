/**
 * auth-client.ts - auth client
 */
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  basePath: '/api/auth',
  trustedOrigins: [
    'http://localhost:3000',
    'http://localhost:3000/trips',
    'https://travel-planner-gamma-navy.vercel.app/',
    'https://travel-planner-gamma-navy.vercel.app/trips',
  ],
})

export const { signIn, signUp, useSession } = authClient
