import React from 'react'
import { Button } from '@/components/ui/button'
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
    <Card key={trip.id}>
      <CardHeader className="pb-2 flex items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg">{trip.name}</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)} (
            {getDuration(trip.startDate, trip.endDate)})
          </p>
        </div>

        {trip.image && (
          <img
            src={trip.image}
            alt={trip.name}
            className="w-28 h-20 object-cover rounded-md shadow-sm"
          />
        )}
      </CardHeader>

      <CardContent className="space-y-2">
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
          <Button
            variant="outline"
            className="px-2 py-1"
            onClick={() => onEdit(trip)}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            className="px-2 py-1"
            onClick={() => (onArchive ? onArchive(trip) : undefined)}
          >
            Archive
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
