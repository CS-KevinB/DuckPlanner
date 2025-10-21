import { useSession } from '@/lib/auth-client'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/_authenticated/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(app)/$userId/profile"!</div>
}
