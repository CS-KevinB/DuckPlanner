import { createFileRoute, useParams, useNavigate } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import { useEffect, useState } from 'react'
import { AddEventDropdown } from '@/components/planner/addEvent'
import { AddFlightDialog, Flight } from '@/components/planner/addFlight'
import { AddActivityDialog, Activity } from '@/components/planner/addActivity'
import { AddHotelDialog, Hotel } from '@/components/planner/addHotel'
import {
  AddRentalCarDialog,
  RentalCar,
} from '@/components/planner/addRentalCar'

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
  Car,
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
  type: 'flight' | 'hotel' | 'activity' | 'event' | 'rental'
  title: string
  time: string
  location?: string
  details?: Flight | Activity | Hotel | RentalCar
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
    'none' | 'event' | 'flight' | 'hotel' | 'activity' | 'rental'
  >('none')
  const [activeDay, setActiveDay] = useState<string | null>(null)
  const [trips, setTrips] = useState<Trip[]>([])
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [events, setEvents] = useState<PlannerEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null)
  const [editingRental, setEditingRental] = useState<RentalCar | null>(null)
  const [currentEventId, setCurrentEventId] = useState<string>('')

  useEffect(() => {
    async function loadTripsFlightsHotelsActivitiesRentals() {
      if (!user) return
      try {
        setLoading(true)

        const tripsRes = await fetch(`/api/trips/attendees/${user.id}`)
        const tripsData: Trip[] = await tripsRes.json()
        setTrips(tripsData)

        const match = tripsData.find((t) => t.id === tripId)
        setSelectedTrip(match || null)

        if (tripId) {
          const [flightsRes, hotelsRes, activitiesRes, rentalsRes] =
            await Promise.all([
              fetch(`/api/flights/trip/${tripId}`),
              fetch(`/api/hotels/trip/${tripId}`),
              fetch(`/api/activities/trip/${tripId}`),
              fetch(`/api/rentalCars/trip/${tripId}`),
            ])

          const allEvents: PlannerEvent[] = []

          if (flightsRes.ok) {
            const flights: Flight[] = await flightsRes.json()
            flights.forEach((flight) =>
              allEvents.push(...eventsFromFlight(flight)),
            )
          }

          if (hotelsRes.ok) {
            const hotels: Hotel[] = await hotelsRes.json()
            hotels.forEach((hotel) => allEvents.push(...eventsFromHotel(hotel)))
          }

          if (rentalsRes.ok) {
            const rentals: RentalCar[] = await rentalsRes.json()
            rentals.forEach((rental) =>
              allEvents.push(...eventsFromRentalCar(rental)),
            )
          }

          if (activitiesRes.ok) {
            const activities: Activity[] = await activitiesRes.json()
            activities.forEach((activity) =>
              allEvents.push(
                ...eventsFromActivity(
                  activity,
                  activity.startTime ||
                    match?.startDate ||
                    new Date().toISOString(),
                ),
              ),
            )
          }

          setEvents(sortEvents(allEvents))
        }
      } catch (error) {
        console.error(
          'Error loading trips, flights, hotels, activities, rentals:',
          error,
        )
      } finally {
        setLoading(false)
      }
    }

    loadTripsFlightsHotelsActivitiesRentals()
  }, [user, tripId])

  // ------------------- Derive map pins from all event types -------------------

  const st: any = selectedTrip

  const tripPin =
    st && st.lat != null && st.lng != null
      ? [
          {
            id: `trip-${st.id}`,
            name: st.destination || st.name,
            type: 'trip' as const,
            location: null,
            lat: st.lat as number,
            lng: st.lng as number,
            time: st.startDate,
          },
        ]
      : []

  const mapPins = (events ?? [])
    .filter((ev) => {
      if (ev.type === 'flight') return !ev.id.endsWith('-landing')
      if (ev.type === 'hotel') return !ev.id.endsWith('-checkout')
      if (ev.type === 'activity') return !ev.id.endsWith('-end')
      if (ev.type === 'rental') return !ev.id.endsWith('-dropoff')
      return true
    })
    .flatMap((ev) => {
      if (ev.type === 'activity') {
        const d = ev.details as Activity
        if (d?.lat == null || d?.lng == null) return []
        return [
          {
            id: d.id,
            name: d.name ?? ev.title,
            type: 'activity' as const,
            location: d.location,
            lat: d.lat,
            lng: d.lng,
            time: d.startTime ?? ev.time,
          },
        ]
      }

      if (ev.type === 'flight') {
        const f = ev.details as any

        const pins: any[] = []

        if (f?.departureLat != null && f?.departureLng != null) {
          pins.push({
            id: `${f.id}-dep`,
            name: `Flight ${f.flightNumber ?? ''} Departure`.trim(),
            type: 'flight' as const,
            location: f.departureAirport ?? null,
            lat: f.departureLat,
            lng: f.departureLng,
            time: f.departureTime ?? ev.time,
          })
        }

        if (f?.arrivalLat != null && f?.arrivalLng != null) {
          pins.push({
            id: `${f.id}-arr`,
            name: `Flight ${f.flightNumber ?? ''} Arrival`.trim(),
            type: 'flight' as const,
            location: f.arrivalAirport ?? null,
            lat: f.arrivalLat,
            lng: f.arrivalLng,
            time: f.arrivalTime ?? ev.time,
          })
        }

        return pins
      }

      // (optional later) hotels/rentals pins
      return []
    })
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)

  // ------------------- Handlers -------------------

  const handleFlightAdded = (flight: Flight) => {
    setEvents((prev) => sortEvents([...prev, ...eventsFromFlight(flight)]))
  }

  const handleFlightUpdated = (updated: Flight) => {
    setEvents((prev) => {
      const others = prev.filter((ev) => ev.details?.id !== updated.id)
      return sortEvents([...others, ...eventsFromFlight(updated)])
    })
    setEditingFlight(null)
  }

  const handleDeleteFlight = async (eventId: string) => {
    if (!selectedTrip) return

    const flightId = eventId.replace(/-landing$/, '')

    try {
      const res = await fetch(`/api/flights/${flightId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete flight')

      const [flightsRes, hotelsRes, activitiesRes, rentalsRes] =
        await Promise.all([
          fetch(`/api/flights/trip/${selectedTrip.id}`),
          fetch(`/api/hotels/trip/${selectedTrip.id}`),
          fetch(`/api/activities/trip/${selectedTrip.id}`),
          fetch(`/api/rentalCars/trip/${selectedTrip.id}`),
        ])

      const flights: Flight[] = flightsRes.ok ? await flightsRes.json() : []
      const hotels: Hotel[] = hotelsRes.ok ? await hotelsRes.json() : []
      const activities: Activity[] = activitiesRes.ok
        ? await activitiesRes.json()
        : []
      const rentals: RentalCar[] = rentalsRes.ok ? await rentalsRes.json() : []

      const flightEvents = flights.flatMap(eventsFromFlight)
      const hotelEvents = hotels.flatMap(eventsFromHotel)
      const activityEvents = activities.flatMap((a) =>
        eventsFromActivity(a, a.startTime || selectedTrip.startDate),
      )
      const rentalEvents = rentals.flatMap(eventsFromRentalCar)

      setEvents(
        sortEvents([
          ...flightEvents,
          ...hotelEvents,
          ...activityEvents,
          ...rentalEvents,
        ]),
      )
    } catch (error) {
      console.error('Error deleting flight:', error)
    }

    if (editingFlight && editingFlight.id === flightId) {
      setEditingFlight(null)
    }
  }

  const handleEditFlight = (event: PlannerEvent) => {
    if (event.type !== 'flight' || !event.details) return
    const flight = event.details as Flight
    setEditingFlight(flight)
    setActiveDay(formatDateKey(new Date(flight.departureTime || event.time)))
    setOpenForm('flight')
  }

  const handleActivityAdded = (activity: Activity) => {
    const newEvents = eventsFromActivity(
      activity,
      activeDay || selectedTrip?.startDate || '',
    )
    setEvents((prev) => sortEvents([...prev, ...newEvents]))
  }

  const handleActivityUpdated = (updated: Activity) => {
    setEvents((prev) => {
      const others = prev.filter((ev) => ev.details?.id !== updated.id)
      return sortEvents([
        ...others,
        ...eventsFromActivity(
          updated,
          activeDay || selectedTrip?.startDate || '',
        ),
      ])
    })
    setEditingActivity(null)
  }

  const handleDeleteActivity = async (eventId: string) => {
    if (!selectedTrip) return

    const activityId = eventId.replace(/-end$/, '')

    try {
      const res = await fetch(`/api/activities/${activityId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete activity')

      const [flightsRes, hotelsRes, activitiesRes, rentalsRes] =
        await Promise.all([
          fetch(`/api/flights/trip/${selectedTrip.id}`),
          fetch(`/api/hotels/trip/${selectedTrip.id}`),
          fetch(`/api/activities/trip/${selectedTrip.id}`),
          fetch(`/api/rentalCars/trip/${selectedTrip.id}`),
        ])

      const flights: Flight[] = flightsRes.ok ? await flightsRes.json() : []
      const hotels: Hotel[] = hotelsRes.ok ? await hotelsRes.json() : []
      const activities: Activity[] = activitiesRes.ok
        ? await activitiesRes.json()
        : []
      const rentals: RentalCar[] = rentalsRes.ok ? await rentalsRes.json() : []

      const flightEvents = flights.flatMap(eventsFromFlight)
      const hotelEvents = hotels.flatMap(eventsFromHotel)
      const activityEvents = activities.flatMap((a) =>
        eventsFromActivity(a, a.startTime || selectedTrip.startDate),
      )
      const rentalEvents = rentals.flatMap(eventsFromRentalCar)

      setEvents(
        sortEvents([
          ...flightEvents,
          ...hotelEvents,
          ...activityEvents,
          ...rentalEvents,
        ]),
      )
    } catch (error) {
      console.error('Error deleting activity:', error)
    }

    if (editingActivity && editingActivity.id === activityId) {
      setEditingActivity(null)
    }
  }

  const handleEditActivity = (event: PlannerEvent) => {
    if (event.type !== 'activity' || !event.details) return
    setEditingActivity(event.details as Activity)
    setActiveDay(formatDateKey(new Date(event.time)))
    setOpenForm('activity')
  }

  const handleHotelAdded = (hotel: Hotel) => {
    const newEvents = eventsFromHotel(hotel)
    setEvents((prev) => sortEvents([...prev, ...newEvents]))
  }

  const handleHotelUpdated = (updated: Hotel) => {
    setEvents((prev) => {
      const others = prev.filter(
        (ev) => ev.type !== 'hotel' || ev.details?.id !== updated.id,
      )
      return sortEvents([...others, ...eventsFromHotel(updated)])
    })
    setEditingHotel(null)
  }

  const handleDeleteHotel = async (eventId: string) => {
    if (!selectedTrip) return

    const hotelId = eventId.replace(/-checkout$/, '')

    try {
      const res = await fetch(`/api/hotels/${hotelId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete hotel')

      const [flightsRes, hotelsRes, activitiesRes, rentalsRes] =
        await Promise.all([
          fetch(`/api/flights/trip/${selectedTrip.id}`),
          fetch(`/api/hotels/trip/${selectedTrip.id}`),
          fetch(`/api/activities/trip/${selectedTrip.id}`),
          fetch(`/api/rentalCars/trip/${selectedTrip.id}`),
        ])

      const flights: Flight[] = flightsRes.ok ? await flightsRes.json() : []
      const hotels: Hotel[] = hotelsRes.ok ? await hotelsRes.json() : []
      const activities: Activity[] = activitiesRes.ok
        ? await activitiesRes.json()
        : []
      const rentals: RentalCar[] = rentalsRes.ok ? await rentalsRes.json() : []

      const flightEvents = flights.flatMap(eventsFromFlight)
      const hotelEvents = hotels.flatMap(eventsFromHotel)
      const activityEvents = activities.flatMap((a) =>
        eventsFromActivity(a, a.startTime || selectedTrip.startDate),
      )
      const rentalEvents = rentals.flatMap(eventsFromRentalCar)

      setEvents(
        sortEvents([
          ...flightEvents,
          ...hotelEvents,
          ...activityEvents,
          ...rentalEvents,
        ]),
      )
    } catch (error) {
      console.error('Error deleting hotel:', error)
    }

    if (editingHotel && editingHotel.id === hotelId) {
      setEditingHotel(null)
    }
  }

  const handleEditHotel = (event: PlannerEvent) => {
    if (event.type !== 'hotel' || !event.details) return
    const hotel = event.details as Hotel
    setEditingHotel(hotel)
    setActiveDay(formatDateKey(new Date(hotel.checkIn)))
    setOpenForm('hotel')
  }

  // ------------------- Rental Car Handlers -------------------

  const handleRentalAdded = (rental: RentalCar) => {
    const newEvents = eventsFromRentalCar(rental)
    setEvents((prev) => sortEvents([...prev, ...newEvents]))
  }

  const handleRentalUpdated = (updated: RentalCar) => {
    setEvents((prev) => {
      const others = prev.filter(
        (ev) => ev.type !== 'rental' || ev.details?.id !== updated.id,
      )
      return sortEvents([...others, ...eventsFromRentalCar(updated)])
    })
    setEditingRental(null)
  }

  const handleDeleteRental = async (eventId: string) => {
    if (!selectedTrip) return

    const rentalId = eventId.replace(/-(pickup|dropoff)$/, '')

    try {
      const res = await fetch(`/api/rentalCars/${rentalId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete rental')

      const [flightsRes, hotelsRes, activitiesRes, rentalsRes] =
        await Promise.all([
          fetch(`/api/flights/trip/${selectedTrip.id}`),
          fetch(`/api/hotels/trip/${selectedTrip.id}`),
          fetch(`/api/activities/trip/${selectedTrip.id}`),
          fetch(`/api/rentalCars/trip/${selectedTrip.id}`),
        ])

      const flights: Flight[] = flightsRes.ok ? await flightsRes.json() : []
      const hotels: Hotel[] = hotelsRes.ok ? await hotelsRes.json() : []
      const activities: Activity[] = activitiesRes.ok
        ? await activitiesRes.json()
        : []
      const rentals: RentalCar[] = rentalsRes.ok ? await rentalsRes.json() : []

      const flightEvents = flights.flatMap(eventsFromFlight)
      const hotelEvents = hotels.flatMap(eventsFromHotel)
      const activityEvents = activities.flatMap((a) =>
        eventsFromActivity(a, a.startTime || selectedTrip.startDate),
      )
      const rentalEvents = rentals.flatMap(eventsFromRentalCar)

      setEvents(
        sortEvents([
          ...flightEvents,
          ...hotelEvents,
          ...activityEvents,
          ...rentalEvents,
        ]),
      )
    } catch (error) {
      console.error('Error deleting rental:', error)
    }

    if (editingRental && editingRental.id === rentalId) {
      setEditingRental(null)
    }
  }

  const handleEditRental = (event: PlannerEvent) => {
    if (event.type !== 'rental' || !event.details) return
    const rental = event.details as RentalCar
    setEditingRental(rental)
    setActiveDay(
      formatDateKey(
        new Date(
          rental.pickupTime ||
            selectedTrip?.startDate ||
            new Date().toISOString(),
        ),
      ),
    )
    setOpenForm('rental')
  }

  // ------------------- Rendering -------------------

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
      case 'rental':
        return <Car className="w-4 h-4 text-orange-600" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  return (
    <div className="lg:p-6 lg:flex lg:gap-6 py-8 px-3 ">
      <div className="lg:flex-1 lg:space-y-6 flex flex-col gap-6 mb-6">
        <div className="flex flex-col gap-3 sm:flex-row justify-between items-start mb-4">
          <div>
            <h1 className="text-xl font-semibold">{selectedTrip.name}</h1>
            <p className="">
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
            <SelectTrigger className="w-50">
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
              <div className="flex lg:flex-row flex-col gap-3 lg:justify-between lg:items-center px-6 lg:py-4 pb-4 border-b">
                <h3 className="text-lg font-semibold">
                  {formatReadableDate(day)}
                </h3>
                <AddEventDropdown
                  onSelect={(type) => {
                    setActiveDay(key)
                    if (type === 'activity') setCurrentEventId('temp-event-id')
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
                    : ev.type === 'activity'
                      ? 'bg-purple-50 border-purple-100 hover:bg-purple-100'
                      : ev.type === 'rental'
                        ? 'bg-orange-50 border-orange-100 hover:bg-orange-100'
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
                            className={`w-5 h-5 transition-transform ${expandedEvent === ev.id ? 'rotate-90' : ''}`}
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

                        {ev.type === 'activity' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditActivity(ev)}
                              className="p-2 hover:bg-purple-200 rounded-md transition-colors"
                              title="Edit activity"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteActivity(ev.id)}
                              className="p-2 hover:bg-red-100 rounded-md transition-colors"
                              title="Delete activity"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}

                        {ev.type === 'rental' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditRental(ev)}
                              className="p-2 hover:bg-orange-200 rounded-md transition-colors"
                              title="Edit rental"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteRental(ev.id)}
                              className="p-2 hover:bg-red-100 rounded-md transition-colors"
                              title="Delete rental"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}
                      </div>

                      {expandedEvent === ev.id && ev.details && (
                        <div className="mt-3 pt-3 border-t ml-11 space-y-2 text-sm border-gray-200">
                          {ev.type === 'flight' && (
                            <>
                              {'flightNumber' in ev.details &&
                                ev.details.flightNumber && (
                                  <p>
                                    <span className="font-medium">
                                      Flight Number:
                                    </span>{' '}
                                    {ev.details.flightNumber}
                                  </p>
                                )}
                              {'seatNumber' in ev.details &&
                                ev.details.seatNumber && (
                                  <p>
                                    <span className="font-medium">Seat:</span>{' '}
                                    {ev.details.seatNumber}
                                  </p>
                                )}
                              {'departureTime' in ev.details &&
                                ev.details.departureTime && (
                                  <p>
                                    <span className="font-medium">
                                      Departure:
                                    </span>{' '}
                                    {formatFullDateTime(
                                      ev.details.departureTime,
                                    )}
                                  </p>
                                )}
                              {'arrivalTime' in ev.details &&
                                ev.details.arrivalTime && (
                                  <p>
                                    <span className="font-medium">
                                      Arrival:
                                    </span>{' '}
                                    {formatFullDateTime(ev.details.arrivalTime)}
                                  </p>
                                )}
                            </>
                          )}
                          {ev.type === 'hotel' && 'address' in ev.details && (
                            <>
                              <p>{ev.details.address}</p>
                              {'roomNumber' in ev.details &&
                                ev.details.roomNumber && (
                                  <p>
                                    <span className="font-medium">Room:</span>{' '}
                                    {ev.details.roomNumber}
                                  </p>
                                )}
                            </>
                          )}
                          {ev.type === 'activity' && 'name' in ev.details && (
                            <>
                              <p>
                                <span className="font-medium">Activity:</span>{' '}
                                {ev.details.name}
                              </p>
                              {'location' in ev.details &&
                                ev.details.location && (
                                  <p>
                                    <span className="font-medium">
                                      Location:
                                    </span>{' '}
                                    {ev.details.location}
                                  </p>
                                )}
                              {'startTime' in ev.details &&
                                ev.details.startTime && (
                                  <p>
                                    <span className="font-medium">Start:</span>{' '}
                                    {formatFullDateTime(ev.details.startTime)}
                                  </p>
                                )}
                              {'endTime' in ev.details &&
                                ev.details.endTime && (
                                  <p>
                                    <span className="font-medium">End:</span>{' '}
                                    {formatFullDateTime(ev.details.endTime)}
                                  </p>
                                )}
                              {'notes' in ev.details && ev.details.notes && (
                                <p>
                                  <span className="font-medium">Notes:</span>{' '}
                                  {ev.details.notes}
                                </p>
                              )}
                            </>
                          )}
                          {ev.type === 'rental' && 'name' in ev.details && (
                            <>
                              <p>
                                <span className="font-medium">Car:</span>{' '}
                                {ev.details.name}
                              </p>
                              {'pickupTime' in ev.details &&
                                ev.details.pickupTime && (
                                  <p>
                                    <span className="font-medium">Pickup:</span>{' '}
                                    {formatFullDateTime(ev.details.pickupTime)}
                                  </p>
                                )}
                              {'dropoffTime' in ev.details &&
                                ev.details.dropoffTime && (
                                  <p>
                                    <span className="font-medium">
                                      Drop-off:
                                    </span>{' '}
                                    {formatFullDateTime(ev.details.dropoffTime)}
                                  </p>
                                )}
                              {'notes' in ev.details && ev.details.notes && (
                                <p>
                                  <span className="font-medium">Notes:</span>{' '}
                                  {ev.details.notes}
                                </p>
                              )}
                            </>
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

      <AddActivityDialog
        open={openForm === 'activity'}
        onOpenChange={(open) => {
          if (!open) setEditingActivity(null)
          setOpenForm(open ? 'activity' : 'none')
        }}
        tripId={selectedTrip.id}
        defaultDate={
          activeDay ? new Date(activeDay) : new Date(selectedTrip.startDate)
        }
        onAdd={handleActivityAdded}
        editingActivity={editingActivity}
        onUpdate={handleActivityUpdated}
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

      <AddRentalCarDialog
        open={openForm === 'rental'}
        onOpenChange={(open) => {
          if (!open) setEditingRental(null)
          setOpenForm(open ? 'rental' : 'none')
        }}
        tripId={selectedTrip.id}
        defaultDate={
          activeDay ? new Date(activeDay) : new Date(selectedTrip.startDate)
        }
        onAdd={handleRentalAdded}
        editingRentalCar={editingRental}
        onUpdate={handleRentalUpdated}
      />

      {/* Sticky map — now receives activity pins automatically */}
      <div className="lg:w-96 sticky top-6 h-[calc(100vh-3rem)]">
        <div className="w-full h-full rounded-lg overflow-hidden shadow border bg-white">
          <Map pins={[...tripPin, ...mapPins]} />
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
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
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

  plannerEvents.push({
    id: flight.id!,
    type: 'flight',
    title: flight.flightNumber ? `Flight ${flight.flightNumber}` : 'Flight',
    time: flight.departureTime,
    location: undefined,
    details: flight,
  })

  if (flight.arrivalTime) {
    plannerEvents.push({
      id: `${flight.id}-landing`,
      type: 'flight',
      title: flight.flightNumber ? `Flight ${flight.flightNumber}` : 'Flight',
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

function eventsFromActivity(activity: Activity, day: string): PlannerEvent[] {
  return [
    {
      id: activity.id!,
      type: 'activity',
      title: `${activity.name}`,
      time: activity.startTime ?? day,
      location: undefined,
      details: activity,
    },
    {
      id: `${activity.id!}`,
      type: 'activity',
      title: `${activity.name}`,
      time: activity.endTime ?? activity.startTime ?? day,
      location: undefined,
      details: activity,
    },
  ]
}

function eventsFromRentalCar(rental: RentalCar): PlannerEvent[] {
  return [
    {
      id: rental.id!,
      type: 'rental',
      title: 'Rental Pickup',
      time: rental.pickupTime ?? new Date().toISOString(),
      location: undefined,
      details: rental,
    },
    {
      id: `${rental.id}-dropoff`,
      type: 'rental',
      title: 'Rental Drop-off',
      time: rental.dropoffTime ?? new Date().toISOString(),
      location: undefined,
      details: rental,
    },
  ]
}

function sortEvents(evts: PlannerEvent[]): PlannerEvent[] {
  return [...evts].sort(
    (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
  )
}
