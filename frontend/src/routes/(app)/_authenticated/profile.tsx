import { DeleteUser } from '@/components/profile/delete-user'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/_authenticated/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <span>Hello "/(app)/$userId/profile"!</span>
      <DeleteUser />
    </div>
  )
}
