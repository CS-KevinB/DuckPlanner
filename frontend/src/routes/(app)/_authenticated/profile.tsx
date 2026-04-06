/**
 * profile.tsx - profile route
 */
import { ProfileForm } from '@/components/profile/form'
import { useSession } from '@/lib/auth-client'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/_authenticated/profile')({
  component: RouteComponent,
})

// RouteComponent - route component
function RouteComponent() {
  const { data } = useSession()
  const user = data?.user

  if (!user) {
    return null
  }

  return (
    <div className="w-full mx-14 py-8">
      <ProfileForm user={user} />
      {/* <DeleteUser /> */}
    </div>
  )
}
