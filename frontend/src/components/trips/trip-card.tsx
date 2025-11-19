import React from 'react'
import { Button } from '@/components/ui/button'
import { Camera, MoreHorizontal, Archive } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useNavigate } from '@tanstack/react-router'
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@/components/ui/card'

interface TripAttendee {
  id: string
  name: string
  email: string
}

export interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  attendees?: TripAttendee[]
  notes?: string
  image?: string
}

interface Props {
  trip: Trip
  onEdit: (trip: Trip) => void
  onArchive?: (trip: Trip) => void
  onDelete?: (id: string) => void
}

export default function TripCard({ trip, onEdit, onArchive, onDelete }: Props) {
  const navigate = useNavigate()

  const getDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = end.getTime() - start.getTime()
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1
    return days === 1 ? '1 day' : `${days} days`
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })

  return (
    <Card key={trip.id} className="h-full flex flex-col pt-0 pb-5">
      <div className="w-full h-40 overflow-hidden rounded-t-xl bg-gray-50 flex items-center justify-center">
        {trip.image ? (
          <img
            src={trip.image}
            alt={trip.name}
            className="max-h-40 w-auto object-contain"
          />
        ) : (
          <Button
            variant="outline"
            className="w-full h-40 flex items-center justify-center rounded-t-md border-dashed border-gray-200 text-gray-500"
            onClick={() => onEdit(trip)}
            aria-label={`Add image for ${trip.name}`}
          >
            <div className="flex flex-col items-center gap-2">
              <Camera className="size-6" />
              <span className="text-sm">Add image</span>
            </div>
          </Button>
        )}
      </div>

      <CardHeader className="pb-2 flex items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg">{trip.name}</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)} (
            {getDuration(trip.startDate, trip.endDate)})
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-2 flex-grow">
        {trip.attendees && trip.attendees.length > 0 && (
          <p className="text-sm">
            Attendees: {trip.attendees.map((a) => a.name).join(', ')}
          </p>
        )}

        {trip.notes && (
          <p className="text-sm text-muted-foreground">Notes: {trip.notes}</p>
        )}
      </CardContent>

      <CardFooter className="px-0">
        <div className="flex gap-2 w-full justify-end pr-5">
          <div className="inline-flex items-center rounded-md overflow-hidden border">
            <Button
              className="px-3 py-2 text-sm bg-[var(--white)] text-[var(--dark-blue)] rounded-l-md"
              onClick={() => {
                navigate({
                  to: '/planner/$tripId',
                  params: { tripId: trip.id },
                })
              }}
            >
              View plan
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => onEdit(trip)}>
                    Quick edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => (onArchive ? onArchive(trip) : undefined)}
                  >
                    <Archive className="size-4" />
                    Archive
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
