import { createFileRoute, useParams, useNavigate } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import { useEffect, useState } from 'react'
import { AddEventDropdown } from '@/components/planner/addEvent'
import { AddFlightDialog, Flight } from '@/components/planner/addFlight'
import { AddHotelDialog } from '@/components/planner/addHotel'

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
  Hotel as HotelIcon,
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
interface Hotel {
  id?: string
  tripId: string
  checkIn: string
  checkOut: string
  address: string
  roomNumber?: string | null
}

interface PlannerEvent {
  id: string
  type: 'flight' | 'hotel' | 'activity' | 'event'
  title: string
  time: string
  location?: string
  details?: Flight | Hotel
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
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null)

  // Load trips + flights + hotels for this trip
  useEffect(() => {
    async function loadTripsFlightsHotels() {
      if (!user) return

      try {
        setLoading(true)

        const tripsRes = await fetch(`/api/trips/attendees/${user.id}`)
        const tripsData = await tripsRes.json()
        setTrips(tripsData)

        const match = tripsData.find((t: Trip) => t.id === tripId)
        setSelectedTrip(match || null)

        if (tripId) {
          const [flightsRes, hotelsRes] = await Promise.all([
            fetch(`/api/flights/trip/${tripId}`),
            fetch(`/api/hotels/trip/${tripId}`),
          ])

          const allEvents: PlannerEvent[] = []

          if (flightsRes.ok) {
            const flights: Flight[] = await flightsRes.json()
            flights.forEach((flight) => {
              allEvents.push(...eventsFromFlight(flight))
            })
          }

          if (hotelsRes.ok) {
            const hotels: Hotel[] = await hotelsRes.json()
            hotels.forEach((hotel) => {
              allEvents.push(...eventsFromHotel(hotel))
            })
          }

          setEvents(sortEvents(allEvents))
        }
      } catch (error) {
        console.error('Error loading trips, flights, hotels:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTripsFlightsHotels()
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

  const handleDeleteFlight = (eventId: string) => {
    const flightId = eventId.replace('-landing', '')

    setEvents((prev) => prev.filter((ev) => ev.details?.id !== flightId))

    if (editingFlight && editingFlight.id === flightId) {
      setEditingFlight(null)
    }

    fetch(`/api/flights/${flightId}`, {
      method: 'DELETE',
    }).catch((err) => console.error('Failed to delete flight', err))
  }

  const handleEditFlight = (event: PlannerEvent) => {
    if (event.type !== 'flight' || !event.details) return
    const flight = event.details as Flight
    setEditingFlight(flight)
    const dep = new Date(flight.departureTime || event.time)
    setActiveDay(formatDateKey(dep))
    setOpenForm('flight')
  }

  // when a hotel is created from AddHotelDialog
  const handleHotelAdded = (hotel: Hotel) => {
    if (!hotel.id) {
      console.warn('Hotel is missing id:', hotel)
      return
    }
    const newEvents = eventsFromHotel(hotel)
    setEvents((prev) => sortEvents([...prev, ...newEvents]))
  }

  const handleHotelUpdated = (updated: Hotel) => {
    setEvents((prev) => {
      const others = prev.filter(
        (ev) => ev.type !== 'hotel' || ev.details?.id !== updated.id,
      )
      const replacement = eventsFromHotel(updated)
      return sortEvents([...others, ...replacement])
    })
    setEditingHotel(null)
  }

  const handleDeleteHotel = (eventId: string) => {
    const hotelId = eventId.replace('-checkout', '')

    setEvents((prev) =>
      prev.filter((ev) => ev.type !== 'hotel' || ev.details?.id !== hotelId),
    )

    if (editingHotel && editingHotel.id === hotelId) {
      setEditingHotel(null)
    }

    fetch(`/api/hotels/${hotelId}`, {
      method: 'DELETE',
    }).catch((err) => console.error('Failed to delete hotel', err))
  }

  const handleEditHotel = (event: PlannerEvent) => {
    if (event.type !== 'hotel' || !event.details) return
    const hotel = event.details as Hotel
    setEditingHotel(hotel)
    const checkInDate = new Date(hotel.checkIn)
    setActiveDay(formatDateKey(checkInDate))
    setOpenForm('hotel')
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
        return <HotelIcon className="w-4 h-4 text-green-600" />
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

                {dayEvents.map((ev) => {
                  const isHotel = ev.type === 'hotel'
                  const cardColorClasses = isHotel
                    ? 'bg-green-50 border-green-100 hover:bg-green-100'
                    : 'bg-blue-50 border-blue-100 hover:bg-blue-100'

                  return (
                    <div
                      key={ev.id}
                      className={`p-4 border rounded-lg transition-colors ${cardColorClasses}`}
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
                          <p className="font-medium text-gray-900">
                            {ev.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            {formatTime(ev.time)}
                            {!isHotel && ev.location ? ` • ${ev.location}` : ''}
                          </p>
                        </div>

                        {ev.type === 'flight' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditFlight(ev)}
                              className="p-2 hover:bg-blue-200 rounded-md transition-colors"
                              title="Edit flight"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteFlight(ev.id)}
                              className="p-2 hover:bg-red-100 rounded-md transition-colors"
                              title="Delete flight"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}

                        {ev.type === 'hotel' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditHotel(ev)}
                              className="p-2 hover:bg-green-200 rounded-md transition-colors"
                              title="Edit hotel"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteHotel(ev.id)}
                              className="p-2 hover:bg-red-100 rounded-md transition-colors"
                              title="Delete hotel"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}
                      </div>
                      {expandedEvent === ev.id &&
                        ev.type === 'flight' &&
                        ev.details && (
                          <div className="mt-3 pt-3 border-t border-blue-200 ml-11 space-y-2 text-sm">
                            {'flightNumber' in ev.details &&
                              ev.details.flightNumber && (
                                <p className="text-gray-700">
                                  <span className="font-medium">
                                    Flight Number:
                                  </span>{' '}
                                  {ev.details.flightNumber}
                                </p>
                              )}
                            {'seatNumber' in ev.details &&
                              ev.details.seatNumber && (
                                <p className="text-gray-700">
                                  <span className="font-medium">Seat:</span>{' '}
                                  {ev.details.seatNumber}
                                </p>
                              )}
                            {'departureTime' in ev.details &&
                              ev.details.departureTime && (
                                <p className="text-gray-700">
                                  <span className="font-medium">
                                    Departure:
                                  </span>{' '}
                                  {formatFullDateTime(ev.details.departureTime)}
                                </p>
                              )}
                            {'arrivalTime' in ev.details &&
                              ev.details.arrivalTime && (
                                <p className="text-gray-700">
                                  <span className="font-medium">Arrival:</span>{' '}
                                  {formatFullDateTime(ev.details.arrivalTime)}
                                </p>
                              )}
                          </div>
                        )}

                      {expandedEvent === ev.id &&
                        ev.type === 'hotel' &&
                        ev.details &&
                        'address' in ev.details && (
                          <div className="mt-3 pt-3 border-t border-green-200 ml-11 space-y-2 text-sm">
                            <p className="text-gray-700">
                              {ev.details.address}
                            </p>
                            {'roomNumber' in ev.details &&
                              ev.details.roomNumber && (
                                <p className="text-gray-700">
                                  <span className="font-medium">Room:</span>{' '}
                                  {ev.details.roomNumber}
                                </p>
                              )}
                          </div>
                        )}
                    </div>
                  )
                })}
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

      <AddHotelDialog
        open={openForm === 'hotel'}
        onOpenChange={(open) => {
          if (!open) setEditingHotel(null)
          setOpenForm(open ? 'hotel' : 'none')
        }}
        tripId={selectedTrip.id}
        defaultDate={
          activeDay ? new Date(activeDay) : new Date(selectedTrip.startDate)
        }
        onAdd={handleHotelAdded}
        editingHotel={editingHotel}
        onUpdate={handleHotelUpdated}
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

function eventsFromHotel(hotel: Hotel): PlannerEvent[] {
  return [
    {
      id: hotel.id!,
      type: 'hotel',
      title: 'Check-in - Hotel',
      time: hotel.checkIn,
      location: hotel.address,
      details: hotel,
    },
    {
      id: `${hotel.id}-checkout`,
      type: 'hotel',
      title: 'Check-out - Hotel',
      time: hotel.checkOut,
      location: hotel.address,
      details: hotel,
    },
  ]
}

function sortEvents(evts: PlannerEvent[]): PlannerEvent[] {
  return [...evts].sort(
    (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
  )
}
