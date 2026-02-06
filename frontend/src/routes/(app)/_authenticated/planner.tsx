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
import { Button } from '@/components/ui/button'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { createAIPlan } from '@/lib/api/aiPlan'

export const Route = createFileRoute('/(app)/_authenticated/planner')({
  component: PlannerPage,
})

interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  notes?: string
  image?: string
}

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
    <div className="p-6 space-y-6">
      {!selectedTripId && (
        <>
          <h1 className="text-2xl font-bold">Select a Trip</h1>

          <Select
            onValueChange={(tripId) =>
              navigate({
                to: '/planner/$tripId',
                params: { tripId },
              })
            }
          >
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Choose trip" />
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
