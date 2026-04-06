/**
 * eventPlanner.tsx - event planner component
 */
import { createFileRoute, useParams, useNavigate } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import { Outlet } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'

export const Route = createFileRoute('/(app)/_authenticated/planner')({
  component: PlannerPage,
})

// Trip - trip interface
interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  notes?: string
  image?: string
}

// PlannerPage - planner page component
function PlannerPage() {
  const { data } = useSession()
  const user = data?.user
  const navigate = useNavigate()

  const params = useParams({ strict: false })
  const selectedTripId = params.tripId as string | undefined

  const [trips, setTrips] = useState<Trip[]>([])

  useEffect(() => {
    if (!user) return

    const loadTrips = async () => {
      try {
        const res = await fetch(`/api/trips/attendees/${user.id}`)

        if (!res.ok) {
          console.error('Failed to load trips', res.status, await res.text())
          setTrips([])
          return
        }

        const tripsData: Trip[] = await res.json()
        setTrips(tripsData)
      } catch (err) {
        console.error('Error loading trips', err)
        setTrips([])
      }
    }

    loadTrips()
  }, [user])

  if (!user) return null

  return (
    <div className="w-full mx-14 py-8 flex flex-col gap-1">
      {!selectedTripId && (
        <>
          <h1 className="text-xl font-semibold">Select a Trip</h1>

          <Select
            onValueChange={(tripId) =>
              navigate({
                to: '/planner/$tripId',
                params: { tripId },
              })
            }
          >
            <SelectTrigger className="w-75">
              <SelectValue placeholder="Choose a trip" />
            </SelectTrigger>

            <SelectContent>
              {trips.map((trip) => (
                <SelectItem key={trip.id} value={trip.id}>
                  {trip.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      )}
      <Outlet />
    </div>
  )
}
