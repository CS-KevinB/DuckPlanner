/**
 * trip-card.tsx - trip card component
 */
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Trash } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { useNavigate } from '@tanstack/react-router'
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { User } from '@/lib/types'
import TripForm from './trip-form'
import { format } from 'date-fns'
import { getDateString } from '@/lib/utils'

export interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  notes?: string
  image?: string
}

// deleteTrip - delete a trip
async function deleteTrip({ tripId }: { tripId: string }) {
  const res = await fetch(`/api/trips/${tripId}`, { method: 'DELETE' })
  if (!res.ok) {
    throw new Error('Failed to delete trip')
  }
}

// TripCard - trip card component
export default function TripCard({
  userId,
  trip,
}: {
  userId: string
  trip: Trip
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: attendees } = useQuery({
    queryKey: ['trip-attendees', trip.id],
    queryFn: async () => {
      const res = await fetch(`/api/trips/attending/${trip.id}`)
      if (!res.ok) {
        throw new Error('Failed to fetch trip attendees')
      }
      return res.json()
    },
  })

  const getDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = end.getTime() - start.getTime()
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1
    return days === 1 ? '1 day' : `${days} days`
  }

  const { mutate: handleDelete } = useMutation({
    mutationFn: deleteTrip,
    onSuccess: () => {
      toast.success('Trip deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['trips', userId] })
    },
    onError: (error) => {
      toast.error('Failed to delete trip')
      console.error(error)
    },
  })

  if (!trip) {
    return null
  }

  return (
    <Card
      key={trip.id}
      className="cursor-pointer h-full flex flex-col pt-0 pb-5"
    >
      <div className="w-full h-40 overflow-hidden rounded-t-xl bg-gray-50 flex items-center justify-center">
        <TripForm userId={userId} initial={trip} attendees={attendees} />
      </div>

      <CardHeader
        onClick={() => {
          navigate({
            to: '/planner/$tripId',
            params: { tripId: trip.id },
          })
        }}
        className="pb-2 cursor-pointer flex items-start justify-between gap-4"
      >
        <div>
          <CardTitle className="text-lg">{trip.name}</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {getDateString(trip.startDate)} – {getDateString(trip.endDate)} (
            {getDuration(trip.startDate, trip.endDate)})
          </p>
        </div>
      </CardHeader>

      <CardContent
        onClick={() => {
          navigate({
            to: '/planner/$tripId',
            params: { tripId: trip.id },
          })
        }}
        className="space-y-2 cursor-pointer grow"
      >
        {attendees && attendees.length > 0 && (
          <p className="text-sm">
            Attendees: {attendees.map((a: User) => a.name).join(', ')}
          </p>
        )}

        {trip.notes && (
          <p className="text-sm text-muted-foreground">Notes: {trip.notes}</p>
        )}
      </CardContent>

      <CardFooter className="px-0">
        <div className="flex gap-2 w-full justify-end pr-5">
          <div className="inline-flex items-center rounded-md overflow-hidden border">
            <DropdownMenu>
              <DropdownMenuTrigger data-testid="trip-menu-trigger" asChild>
                <Button variant="outline" size="icon" aria-label="More">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    data-testid="delete-trip-trigger"
                    variant="destructive"
                    onClick={() => handleDelete({ tripId: trip.id })}
                  >
                    <Trash className="size-4 text-red-500" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
