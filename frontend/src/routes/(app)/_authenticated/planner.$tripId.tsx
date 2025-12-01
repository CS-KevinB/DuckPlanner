import { createFileRoute, useParams, useNavigate } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import { useEffect, useState } from 'react'
import { AddEventDropdown } from '@/components/planner/addEvent'
import { AddFlightDialog, Flight } from '@/components/planner/addFlight'
import { AddActivityDialog, Activity } from '@/components/planner/addActivity'

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'

import { Card, CardContent } from '@/components/ui/card'
import {
  Calendar,
  Clock,
  Hotel,
  MapPin,
  Plane,
  Edit2,
  Trash2,
  ChevronRight,
} from 'lucide-react'

import Map from '@/components/planner/map'

interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  image?: string
}

interface PlannerEvent {
  id: string
  type: 'flight' | 'hotel' | 'activity' | 'event'
  title: string
  time: string
  location?: string
  details?: Flight | Activity
}

export const Route = createFileRoute('/(app)/_authenticated/planner/$tripId')({
  component: PlannerPage,
})

function PlannerPage() {
  const { tripId } = useParams({
    from: '/(app)/_authenticated/planner/$tripId',
  })

  const { data } = useSession()
  const user = data?.user
  const navigate = useNavigate()

  const [openForm, setOpenForm] = useState<
    'none' | 'event' | 'flight' | 'hotel' | 'activity'
  >('none')

  const [activeDay, setActiveDay] = useState<string | null>(null)
  const [trips, setTrips] = useState<Trip[]>([])
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [events, setEvents] = useState<PlannerEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [currentEventId, setCurrentEventId] = useState<string>('')

  useEffect(() => {
    async function loadTripsAndFlights() {
      if (!user) return

      try {
        setLoading(true)

        const tripsRes = await fetch(`/api/trips/attendees/${user.id}`)
        const tripsData = await tripsRes.json()
        setTrips(tripsData)

        const match = tripsData.find((t: Trip) => t.id === tripId)
        setSelectedTrip(match || null)

        if (tripId) {
          // Fetch flights
          const flightsRes = await fetch(`/api/flights/trip/${tripId}`)
          let flightEvents: PlannerEvent[] = []
          if (flightsRes.ok) {
            const flights: Flight[] = await flightsRes.json()
            flights.forEach((flight) => {
              flightEvents.push(...eventsFromFlight(flight))
            })
          }

          // Fetch activities
          const activitiesRes = await fetch(`/api/activities/trip/${tripId}`)
          let activityEvents: PlannerEvent[] = []
          if (activitiesRes.ok) {
            const activities: Activity[] = await activitiesRes.json()
            activities.forEach((activity) => {
              activityEvents.push(
                eventFromActivity(
                  activity,
                  activity.startTime ||
                    selectedTrip?.startDate ||
                    new Date().toISOString(),
                ),
              )
            })
          }

          setEvents(sortEvents([...flightEvents, ...activityEvents]))
        }
      } catch (error) {
        console.error('Error loading trips and flights:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTripsAndFlights()
  }, [user, tripId])

  const handleFlightAdded = (flight: Flight) => {
    const newEvents = eventsFromFlight(flight)
    setEvents((prev) => sortEvents([...prev, ...newEvents]))
  }

  const handleFlightUpdated = (updated: Flight) => {
    setEvents((prev) => {
      const others = prev.filter((ev) => ev.details?.id !== updated.id)
      const replacement = eventsFromFlight(updated)
      return sortEvents([...others, ...replacement])
    })
    setEditingFlight(null)
  }

  const handleDeleteFlight = async (eventId: string) => {
    const flightId = eventId.replace('-landing', '')

    try {
      const res = await fetch(`/api/flights/${flightId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete flight')

      // Refetch all flights and activities for this trip
      if (!selectedTrip) return
      const flightsRes = await fetch(`/api/flights/trip/${selectedTrip.id}`)
      const flights: Flight[] = flightsRes.ok ? await flightsRes.json() : []

      const activitiesRes = await fetch(
        `/api/activities/trip/${selectedTrip.id}`,
      )
      const activities: Activity[] = activitiesRes.ok
        ? await activitiesRes.json()
        : []

      const flightEvents = flights.flatMap(eventsFromFlight)
      const activityEvents = activities.map((activity) =>
        eventFromActivity(
          activity,
          activity.startTime || selectedTrip.startDate,
        ),
      )

      setEvents(sortEvents([...flightEvents, ...activityEvents]))
    } catch (error) {
      console.error('Error deleting flight:', error)
    }

    if (editingFlight && editingFlight.id === flightId) {
      setEditingFlight(null)
    }
  }

  const handleEditFlight = (event: PlannerEvent) => {
    if (!event.details) return
    setEditingFlight(event.details as Flight)
    const dep = new Date((event.details as Flight).departureTime || event.time)
    setActiveDay(formatDateKey(dep))
    setOpenForm('flight')
  }

  const handleActivityAdded = (activity: Activity) => {
    const newEvent = eventFromActivity(
      activity,
      activeDay || selectedTrip?.startDate || '',
    )
    setEvents((prev) => sortEvents([...prev, newEvent]))
  }

  const handleActivityUpdated = (updated: Activity) => {
    setEvents((prev) => {
      const others = prev.filter((ev) => ev.details?.id !== updated.id)
      const replacement = eventFromActivity(
        updated,
        activeDay || selectedTrip?.startDate || '',
      )
      return sortEvents([...others, replacement])
    })
    setEditingActivity(null)
  }

  const handleDeleteActivity = async (activityId: string) => {
    try {
      const res = await fetch(`/api/activities/${activityId}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setEvents((prev) => prev.filter((ev) => ev.id !== activityId))
      }
    } catch (error) {
      console.error('Error deleting activity:', error)
    }
  }

  const handleEditActivity = (event: PlannerEvent) => {
    if (!event.details || event.type !== 'activity') return
    setEditingActivity(event.details as Activity)
    setActiveDay(formatDateKey(new Date(event.time)))
    setOpenForm('activity')
  }

  if (loading || !selectedTrip) {
    return (
      <div className="p-6">
        <div className="text-lg">Loading trip…</div>
      </div>
    )
  }

  const daysBetween = getDateRange(selectedTrip.startDate, selectedTrip.endDate)

  const eventsByDay: Record<string, PlannerEvent[]> = {}
  daysBetween.forEach((day) => {
    const key = formatDateKey(day)
    eventsByDay[key] = events.filter((ev) => sameDay(ev.time, day))
  })

  const getIcon = (type: string) => {
    switch (type) {
      case 'flight':
        return <Plane className="w-4 h-4 text-blue-600" />
      case 'hotel':
        return <Hotel className="w-4 h-4 text-green-600" />
      case 'activity':
        return <MapPin className="w-4 h-4 text-purple-600" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  return (
    <div className="p-6 flex gap-6">
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold">{selectedTrip.name}</h1>
            <p className="text-gray-500 mt-1">
              {formatReadableDate(selectedTrip.startDate)} –{' '}
              {formatReadableDate(selectedTrip.endDate)}
            </p>
          </div>

          <Select
            onValueChange={(newTripId) =>
              navigate({
                to: '/planner/$tripId',
                params: { tripId: newTripId },
              })
            }
            defaultValue={selectedTrip.id}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Change trip" />
            </SelectTrigger>

            <SelectContent>
              {trips.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {daysBetween.map((day) => {
          const key = formatDateKey(day)
          const dayEvents = eventsByDay[key] || []

          return (
            <Card key={key}>
              <div className="flex justify-between items-center px-6 py-4 border-b">
                <h3 className="text-lg font-semibold">
                  {formatReadableDate(day)}
                </h3>

                <AddEventDropdown
                  onSelect={(type) => {
                    setActiveDay(key)
                    if (type === 'activity') {
                      setCurrentEventId('temp-event-id')
                    }
                    setOpenForm(type)
                  }}
                />
              </div>

              <CardContent className="space-y-3 pt-4">
                {dayEvents.length === 0 && (
                  <div className="py-6 text-center text-gray-500">
                    <Calendar className="w-6 h-6 mx-auto mb-2 opacity-50" />
                    No events planned for this day
                  </div>
                )}

                {dayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-4 border rounded-lg transition-colors ${
                      ev.type === 'activity'
                        ? 'bg-purple-50 border-purple-100 hover:bg-purple-100'
                        : 'bg-blue-50 border-blue-100 hover:bg-blue-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          setExpandedEvent(
                            expandedEvent === ev.id ? null : ev.id,
                          )
                        }
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <ChevronRight
                          className={`w-5 h-5 transition-transform ${
                            expandedEvent === ev.id ? 'rotate-90' : ''
                          }`}
                        />
                      </button>

                      {getIcon(ev.type)}

                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{ev.title}</p>
                        <p className="text-sm text-gray-600">
                          {formatTime(ev.time)}
                          {ev.location ? ` • ${ev.location}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (ev.type === 'flight') {
                              handleEditFlight(ev)
                            } else if (ev.type === 'activity') {
                              handleEditActivity(ev)
                            }
                          }}
                          className={`p-2 rounded-md transition-colors ${
                            ev.type === 'activity'
                              ? 'hover:bg-purple-200'
                              : 'hover:bg-blue-200'
                          }`}
                          title={
                            ev.type === 'flight'
                              ? 'Edit flight'
                              : 'Edit activity'
                          }
                        >
                          <Edit2 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => {
                            if (ev.type === 'flight') {
                              handleDeleteFlight(ev.id)
                            } else if (ev.type === 'activity') {
                              handleDeleteActivity(ev.id)
                            }
                          }}
                          className="p-2 hover:bg-red-100 rounded-md transition-colors"
                          title={
                            ev.type === 'flight'
                              ? 'Delete flight'
                              : 'Delete activity'
                          }
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>

                    {expandedEvent === ev.id && ev.details && (
                      <div
                        className={`mt-3 pt-3 border-t ml-11 space-y-2 text-sm ${
                          ev.type === 'activity'
                            ? 'border-purple-200'
                            : 'border-blue-200'
                        }`}
                      >
                        {ev.type === 'flight' && (
                          <>
                            {(ev.details as Flight).flightNumber && (
                              <p className="text-gray-700">
                                <span className="font-medium">
                                  Flight Number:
                                </span>{' '}
                                {(ev.details as Flight).flightNumber}
                              </p>
                            )}
                            {(ev.details as Flight).seatNumber && (
                              <p className="text-gray-700">
                                <span className="font-medium">Seat:</span>{' '}
                                {(ev.details as Flight).seatNumber}
                              </p>
                            )}
                            {(ev.details as Flight).departureTime && (
                              <p className="text-gray-700">
                                <span className="font-medium">Departure:</span>{' '}
                                {formatFullDateTime(
                                  (ev.details as Flight).departureTime,
                                )}
                              </p>
                            )}
                            {(ev.details as Flight).arrivalTime && (
                              <p className="text-gray-700">
                                <span className="font-medium">Arrival:</span>{' '}
                                {formatFullDateTime(
                                  (ev.details as Flight).arrivalTime!,
                                )}
                              </p>
                            )}
                          </>
                        )}
                        {ev.type === 'activity' && (
                          <>
                            <p className="text-gray-700">
                              <span className="font-medium">Activity:</span>{' '}
                              {(ev.details as Activity).name}
                            </p>
                            {(ev.details as Activity).startTime && (
                              <p className="text-gray-700">
                                <span className="font-medium">Start:</span>{' '}
                                {formatFullDateTime(
                                  (ev.details as Activity).startTime!,
                                )}
                              </p>
                            )}
                            {(ev.details as Activity).endTime && (
                              <p className="text-gray-700">
                                <span className="font-medium">End:</span>{' '}
                                {formatFullDateTime(
                                  (ev.details as Activity).endTime!,
                                )}
                              </p>
                            )}
                            {(ev.details as Activity).notes && (
                              <p className="text-gray-700">
                                <span className="font-medium">Notes:</span>{' '}
                                {(ev.details as Activity).notes}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <AddFlightDialog
        open={openForm === 'flight'}
        onOpenChange={(open) => {
          if (!open) setEditingFlight(null)
          setOpenForm(open ? 'flight' : 'none')
        }}
        tripId={selectedTrip.id}
        defaultDate={
          activeDay ? new Date(activeDay) : new Date(selectedTrip.startDate)
        }
        onAdd={handleFlightAdded}
        editingFlight={editingFlight}
        onUpdate={handleFlightUpdated}
      />

      <AddActivityDialog
        open={openForm === 'activity'}
        onOpenChange={(open) => {
          if (!open) setEditingActivity(null)
          setOpenForm(open ? 'activity' : 'none')
        }}
        defaultDate={
          activeDay ? new Date(activeDay) : new Date(selectedTrip.startDate)
        }
        tripId={selectedTrip.id}
        onAdd={handleActivityAdded}
        editingActivity={editingActivity}
        onUpdate={handleActivityUpdated}
      />

      <div className="w-96 sticky top-6 h-[calc(100vh-3rem)]">
        <div className="w-full h-full rounded-lg overflow-hidden shadow border bg-white">
          <Map />
        </div>
      </div>
    </div>
  )
}

/* ---------- helpers ---------- */

function getDateRange(start: string, end: string) {
  const arr: Date[] = []
  let cur = new Date(start)
  const last = new Date(end)

  while (cur <= last) {
    arr.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return arr
}

function sameDay(a: string, b: Date) {
  const d1 = new Date(a)
  return (
    d1.getFullYear() === b.getFullYear() &&
    d1.getMonth() === b.getMonth() &&
    d1.getDate() === b.getDate()
  )
}

function formatDateKey(d: Date) {
  return d.toISOString().split('T')[0]
}

function formatReadableDate(d: string | Date) {
  const date = new Date(d)
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(t: string) {
  const d = new Date(t)
  return d.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatFullDateTime(t: string) {
  const d = new Date(t)
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function eventsFromFlight(flight: Flight): PlannerEvent[] {
  const plannerEvents: PlannerEvent[] = []

  // departure event
  plannerEvents.push({
    id: flight.id!,
    type: 'flight',
    title: flight.flightNumber ? `Flight ${flight.flightNumber}` : 'Flight',
    time: flight.departureTime,
    location: undefined,
    details: flight,
  })

  // landing event
  if (flight.arrivalTime) {
    plannerEvents.push({
      id: `${flight.id}-landing`,
      type: 'flight',
      title: `Landing - ${
        flight.flightNumber ? `Flight ${flight.flightNumber}` : 'Flight'
      }`,
      time: flight.arrivalTime,
      location: undefined,
      details: flight,
    })
  }

  return plannerEvents
}

function eventFromActivity(activity: Activity, dateKey: string): PlannerEvent {
  // Use startTime if available, otherwise default to noon on the selected day
  const date = activity.startTime
    ? new Date(activity.startTime)
    : new Date(dateKey)
  if (!activity.startTime) {
    date.setHours(12, 0, 0, 0)
  }

  return {
    id: activity.id!,
    type: 'activity',
    title: activity.name,
    time: date.toISOString(),
    location: undefined,
    details: activity,
  }
}

function sortEvents(evts: PlannerEvent[]): PlannerEvent[] {
  return [...evts].sort(
    (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
  )
}
