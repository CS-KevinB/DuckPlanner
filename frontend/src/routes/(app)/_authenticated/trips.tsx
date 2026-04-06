/**
 * trips.tsx - trips route
 */
import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import TripsView from '@/components/trips/trips-view'

export const Route = createFileRoute('/(app)/_authenticated/trips')({
  component: RouteComponent,
})

// RouteComponent - route component
function RouteComponent() {
  const { data } = useSession()
  const user = data?.user

  if (!user) return null

  return (
    <div className=" w-full mx-14 py-8">
      <TripsView userId={user.id} />
    </div>
  )
}
