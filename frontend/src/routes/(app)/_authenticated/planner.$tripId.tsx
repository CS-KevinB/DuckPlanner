/**
 * eventPlanner.tsx - event planner component
 */
import { createFileRoute, useParams, useNavigate } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import { useState } from 'react'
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
  MapPinned,
  Plane,
  Edit2,
  Trash2,
  ChevronRight,
  Car,
} from 'lucide-react'
import Map from '@/components/planner/map'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  AddRideshareDialog,
  Rideshare,
} from '@/components/planner/addRideshare'

// Trip - trip interface
interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  image?: string
  notes?: string
}

// PlannerEvent - planner event interface
interface PlannerEvent {
  id: string
  type: 'flight' | 'hotel' | 'activity' | 'event' | 'rental' | 'rideshare'
  title: string
  time: string
  location?: string
  details?: Flight | Activity | Hotel | RentalCar | Rideshare
}

export const Route = createFileRoute('/(app)/_authenticated/planner/$tripId')({
  component: PlannerPage,
})

// PlannerPage - planner page component
function PlannerPage() {
  const { tripId } = useParams({
    from: '/(app)/_authenticated/planner/$tripId',
  })

  const { data } = useSession()
  const user = data?.user
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(
    null,
  )
  const [openForm, setOpenForm] = useState<
    'none' | 'event' | 'flight' | 'hotel' | 'activity' | 'rental' | 'rideshare'
  >('none')
  const [activeDay, setActiveDay] = useState<string | null>(null)
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null)
  const [editingRental, setEditingRental] = useState<RentalCar | null>(null)
  const [editingRideshare, setEditingRideshare] = useState<Rideshare | null>(
    null,
  )

  // ------------------- Queries -------------------

  const { data: trips = [] } = useQuery<Trip[]>({
    queryKey: ['trips', 'attendees', user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/trips/attendees/${user!.id}`)
      if (!res.ok) throw new Error('Failed to fetch trips')
      return res.json()
    },
    enabled: !!user,
  })

  const { data: flights = [] } = useQuery<Flight[]>({
    queryKey: ['flights', 'trip', tripId],
    queryFn: async () => {
      const res = await fetch(`/api/flights/trip/${tripId}`)
      if (!res.ok) throw new Error('Failed to fetch flights')
      return res.json()
    },
    enabled: !!tripId,
  })

  const { data: hotels = [] } = useQuery<Hotel[]>({
    queryKey: ['hotels', 'trip', tripId],
    queryFn: async () => {
      const res = await fetch(`/api/hotels/trip/${tripId}`)
      if (!res.ok) throw new Error('Failed to fetch hotels')
      return res.json()
    },
    enabled: !!tripId,
  })

  const { data: activities = [], isLoading: activitiesLoading } = useQuery<
    Activity[]
  >({
    queryKey: ['activities', 'trip', tripId],
    queryFn: async () => {
      const res = await fetch(`/api/activities/trip/${tripId}`)
      if (!res.ok) throw new Error('Failed to fetch activities')
      return res.json()
    },
    enabled: !!tripId,
  })

  const { data: rentals = [] } = useQuery<RentalCar[]>({
    queryKey: ['rentals', 'trip', tripId],
    queryFn: async () => {
      const res = await fetch(`/api/rentalCars/trip/${tripId}`)
      if (!res.ok) throw new Error('Failed to fetch rentals')
      return res.json()
    },
    enabled: !!tripId,
  })

  const { data: rideshares = [] } = useQuery<Rideshare[]>({
    queryKey: ['rideshare', 'trip', tripId],
    queryFn: async () => {
      const res = await fetch(`/api/rideshare/trip/${tripId}`)
      if (!res.ok) throw new Error('Failed to fetch rideshares')
      return res.json()
    },
    enabled: !!tripId,
  })

  const selectedTrip = trips.find((t) => t.id === tripId) ?? null
  const loading = !trips.length && activitiesLoading

  // ------------------- Derive events from query data -------------------

  const events = sortEvents([
    ...flights.flatMap(eventsFromFlight),
    ...hotels.flatMap(eventsFromHotel),
    ...activities.flatMap((a) =>
      eventsFromActivity(
        a,
        a.startTime || selectedTrip?.startDate || new Date().toISOString(),
      ),
    ),
    ...rentals.flatMap(eventsFromRentalCar),
    ...rideshares.flatMap(eventsFromRideshare),
  ])

  // ------------------- Delete mutations -------------------

  const invalidateTripData = () => {
    queryClient.invalidateQueries({ queryKey: ['flights', 'trip', tripId] })
    queryClient.invalidateQueries({ queryKey: ['hotels', 'trip', tripId] })
    queryClient.invalidateQueries({ queryKey: ['activities', 'trip', tripId] })
    queryClient.invalidateQueries({ queryKey: ['rentals', 'trip', tripId] })
    queryClient.invalidateQueries({ queryKey: ['rideshare', 'trip', tripId] })
  }

  const { mutate: deleteFlight } = useMutation({
    mutationFn: (flightId: string) =>
      fetch(`/api/flights/${flightId}`, { method: 'DELETE' }).then((r) => {
        if (!r.ok) throw new Error('Failed to delete flight')
      }),
    onSuccess: () => {
      invalidateTripData()
      toast.success('Flight deleted')
    },
    onError: () => toast.error('Failed to delete flight'),
  })

  const { mutate: deleteActivity } = useMutation({
    mutationFn: (activityId: string) =>
      fetch(`/api/activities/${activityId}`, { method: 'DELETE' }).then((r) => {
        if (!r.ok) throw new Error('Failed to delete activity')
      }),
    onSuccess: () => {
      invalidateTripData()
      toast.success('Activity deleted')
    },
    onError: () => toast.error('Failed to delete activity'),
  })

  const { mutate: deleteHotel } = useMutation({
    mutationFn: (hotelId: string) =>
      fetch(`/api/hotels/${hotelId}`, { method: 'DELETE' }).then((r) => {
        if (!r.ok) throw new Error('Failed to delete hotel')
      }),
    onSuccess: () => {
      invalidateTripData()
      toast.success('Hotel deleted')
    },
    onError: () => toast.error('Failed to delete hotel'),
  })

  const { mutate: deleteRental } = useMutation({
    mutationFn: (rentalId: string) =>
      fetch(`/api/rentalCars/${rentalId}`, { method: 'DELETE' }).then((r) => {
        if (!r.ok) throw new Error('Failed to delete rental')
      }),
    onSuccess: () => {
      invalidateTripData()
      toast.success('Rental deleted')
    },
    onError: () => toast.error('Failed to delete rental'),
  })

  const { mutate: deleteRideshare } = useMutation({
    mutationFn: (rideshareId: string) =>
      fetch(`/api/rideshare/${rideshareId}`, { method: 'DELETE' }).then((r) => {
        if (!r.ok) throw new Error('Failed to delete rideshare')
      }),
    onSuccess: () => {
      invalidateTripData()
      toast.success('Rideshare deleted')
    },
    onError: () => toast.error('Failed to delete rideshare'),
  })

  // ------------------- Edit handlers -------------------

  const handleEditFlight = (event: PlannerEvent) => {
    if (event.type !== 'flight' || !event.details) return
    setEditingFlight(event.details as Flight)
    setActiveDay(formatDateKey(new Date(event.time)))
    setOpenForm('flight')
  }

  const handleEditActivity = (event: PlannerEvent) => {
    if (event.type !== 'activity' || !event.details) return
    setEditingActivity(event.details as Activity)
    setActiveDay(formatDateKey(new Date(event.time)))
    setOpenForm('activity')
  }

  const handleEditHotel = (event: PlannerEvent) => {
    if (event.type !== 'hotel' || !event.details) return
    const hotel = event.details as Hotel
    setEditingHotel(hotel)
    setActiveDay(formatDateKey(new Date(hotel.checkIn)))
    setOpenForm('hotel')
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

  const handleEditRideshare = (event: PlannerEvent) => {
    if (event.type !== 'rideshare' || !event.details) return
    const rideshare = event.details as Rideshare
    setEditingRideshare(rideshare)
    setActiveDay(
      formatDateKey(
        new Date(
          rideshare.pickupTime ||
            selectedTrip?.startDate ||
            new Date().toISOString(),
        ),
      ),
    )
    setOpenForm('rideshare')
  }

  // ------------------- Pin click handler -------------------

  const handlePinClick = (pinId: string) => {
    const event = events.find((ev) => getPinIdForEvent(ev) === pinId)
    if (!event) return
    setHighlightedEventId(event.id)
    document
      .getElementById(`event-${event.id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => setHighlightedEventId(null), 2000)
  }

  // ------------------- Map pins -------------------

  const st: any = selectedTrip
  const tripPin =
    st?.lat != null && st?.lng != null
      ? [
          {
            id: `trip-${st.id}`,
            name: st.destination || st.name,
            type: 'trip' as const,
            location: null,
            lat: st.lat,
            lng: st.lng,
            time: st.startDate,
          },
        ]
      : []

  const mapPins = events
    .filter((ev) => {
      if (ev.type === 'flight') return !ev.id.endsWith('-landing')
      if (ev.type === 'hotel') return !ev.id.endsWith('-checkout')
      if (ev.type === 'activity') return !ev.id.endsWith('-end')
      if (ev.type === 'rental') return !ev.id.endsWith('-dropoff')
      if (ev.type === 'rideshare') return !ev.id.endsWith('-dropoff')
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
        if (f?.departureLat != null && f?.departureLng != null)
          pins.push({
            id: `${f.id}-dep`,
            name: `Flight ${f.flightNumber ?? ''} Departure`.trim(),
            type: 'flight' as const,
            location: f.departureAirport ?? null,
            lat: f.departureLat,
            lng: f.departureLng,
            time: f.departureTime ?? ev.time,
          })
        if (f?.arrivalLat != null && f?.arrivalLng != null)
          pins.push({
            id: `${f.id}-arr`,
            name: `Flight ${f.flightNumber ?? ''} Arrival`.trim(),
            type: 'flight' as const,
            location: f.arrivalAirport ?? null,
            lat: f.arrivalLat,
            lng: f.arrivalLng,
            time: f.arrivalTime ?? ev.time,
          })
        return pins
      }
      if (ev.type === 'rideshare') {
        const r = ev.details as any
        const pins: any[] = []
        if (r?.pickupLat != null && r?.pickupLng != null)
          pins.push({
            id: `${r.id}-pickup`,
            name: `${r.providerName} Pickup`,
            type: 'rideshare' as const,
            location: r.pickupLocation ?? null,
            lat: r.pickupLat,
            lng: r.pickupLng,
            time: r.pickupTime ?? ev.time,
          })
        if (r?.dropoffLat != null && r?.dropoffLng != null)
          pins.push({
            id: `${r.id}-dropoff`,
            name: `${r.providerName} Drop-off`,
            type: 'rideshare' as const,
            location: r.dropoffLocation ?? null,
            lat: r.dropoffLat,
            lng: r.dropoffLng,
            time: ev.time,
          })
        return pins
      }
      if (ev.type === 'hotel') {
        const h = ev.details as any
        if (h?.lat == null || h?.lng == null) return []
        return [
          {
            id: h.id,
            name: `Hotel – ${h.address}`,
            type: 'hotel' as const,
            location: h.address ?? null,
            lat: h.lat,
            lng: h.lng,
            time: h.checkIn ?? ev.time,
          },
        ]
      }
      return []
    })
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)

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
      case 'rideshare':
        return <Car className="w-4 h-4 text-red-600" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getGoogleMapsLinkForEvent = (event: PlannerEvent) => {
    const makeQueryUrl = (query?: string | null) => {
      const normalized = String(query ?? '').trim()
      if (!normalized) return null
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(normalized)}`
    }

    const makeCoordinateUrl = (lat?: number | null, lng?: number | null) => {
      if (lat == null || lng == null) return null
      return makeQueryUrl(`${lat},${lng}`)
    }

    if (!event.details) {
      return makeQueryUrl(event.location)
    }

    if (event.type === 'activity') {
      const activity = event.details as Activity
      return (
        makeCoordinateUrl(activity.lat, activity.lng) ??
        makeQueryUrl(activity.location) ??
        makeQueryUrl(activity.name)
      )
    }

    if (event.type === 'hotel') {
      const hotel = event.details as Hotel & {
        lat?: number | null
        lng?: number | null
      }
      return (
        makeCoordinateUrl(hotel.lat, hotel.lng) ?? makeQueryUrl(hotel.address)
      )
    }

    if (event.type === 'rental') {
      const rental = event.details as RentalCar
      return makeQueryUrl(rental.name) ?? makeQueryUrl(event.title)
    }

    if (event.type === 'rideshare') {
      const rideshare = event.details as Rideshare
      const isDropoff = event.id.endsWith('-dropoff')
      if (isDropoff) {
        return (
          makeCoordinateUrl(rideshare.dropoffLat, rideshare.dropoffLng) ??
          makeQueryUrl(rideshare.dropoffLocation) ??
          makeQueryUrl(rideshare.providerName)
        )
      }

      return (
        makeCoordinateUrl(rideshare.pickupLat, rideshare.pickupLng) ??
        makeQueryUrl(rideshare.pickupLocation) ??
        makeQueryUrl(rideshare.providerName)
      )
    }

    if (event.type === 'flight') {
      const flight = event.details as Flight
      const isArrival = event.id.endsWith('-landing')

      if (isArrival) {
        return (
          makeCoordinateUrl(flight.arrivalLat, flight.arrivalLng) ??
          makeQueryUrl(flight.arrivalAirport)
        )
      }

      return (
        makeCoordinateUrl(flight.departureLat, flight.departureLng) ??
        makeQueryUrl(flight.departureAirport)
      )
    }

    return makeQueryUrl(event.location)
  }

  return (
    <div className="lg:p-6 lg:flex lg:gap-6 py-8 px-3">
      <div className="lg:flex-1 lg:space-y-6 flex flex-col gap-4 mb-6">
        <div className="flex flex-col gap-3 sm:flex-row justify-between items-start">
          <div>
            <h1 className="text-xl font-semibold">{selectedTrip.name}</h1>
            <p>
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
        <div className="flex flex-col text-muted-foreground/60">
          <span>{selectedTrip.notes}</span>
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
                  const cardColorClasses =
                    ev.type === 'hotel'
                      ? 'bg-green-50 border-green-100 hover:bg-green-100'
                      : ev.type === 'activity'
                        ? 'bg-purple-50 border-purple-100 hover:bg-purple-100'
                        : ev.type === 'rental'
                          ? 'bg-orange-50 border-orange-100 hover:bg-orange-100'
                          : ev.type === 'rideshare'
                            ? 'bg-red-50 border-red-100 hover:bg-red-100'
                            : 'bg-blue-50 border-blue-100 hover:bg-blue-100'

                  const isHotel = ev.type === 'hotel'
                  const googleMapsLink = getGoogleMapsLinkForEvent(ev)

                  return (
                    <div
                      key={ev.id}
                      id={`event-${ev.id}`}
                      className={`p-4 border rounded-lg transition-colors cursor-pointer ${cardColorClasses} ${highlightedEventId === ev.id ? 'ring-2 ring-inset ring-gray-700' : ''}`}
                      onClick={() => setSelectedPinId(getPinIdForEvent(ev))}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            setExpandedEvent(
                              expandedEvent === ev.id ? null : ev.id,
                            )
                          }
                          data-testid="event-card-trigger"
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
                            {!isHotel && ev.location
                              ? ` • ${formatDisplayLocation(ev.location)}`
                              : ''}
                          </p>
                        </div>

                        {ev.type === 'flight' && (
                          <div className="flex items-center gap-2">
                            {googleMapsLink && (
                              <a
                                href={googleMapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 hover:bg-blue-200 rounded-md transition-colors"
                                title="Open in Google Maps"
                                aria-label="Open in Google Maps"
                              >
                                <MapPinned className="w-4 h-4 text-gray-600" />
                              </a>
                            )}
                            <button
                              onClick={() => handleEditFlight(ev)}
                              className="p-2 hover:bg-blue-200 rounded-md transition-colors"
                              title="Edit flight"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() =>
                                deleteFlight(ev.id.replace(/-landing$/, ''))
                              }
                              className="p-2 hover:bg-blue-200 rounded-md transition-colors"
                              title="Delete flight"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}
                        {ev.type === 'hotel' && (
                          <div className="flex items-center gap-2">
                            {googleMapsLink && (
                              <a
                                href={googleMapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 hover:bg-green-200 rounded-md transition-colors"
                                title="Open in Google Maps"
                                aria-label="Open in Google Maps"
                              >
                                <MapPinned className="w-4 h-4 text-gray-600" />
                              </a>
                            )}
                            <button
                              data-testid="edit-hotel-trigger"
                              onClick={() => handleEditHotel(ev)}
                              className="p-2 hover:bg-green-200 rounded-md transition-colors"
                              title="Edit hotel"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              data-testid="delete-hotel-trigger"
                              onClick={() =>
                                deleteHotel(ev.id.replace(/-checkout$/, ''))
                              }
                              className="p-2 hover:bg-green-200 rounded-md transition-colors"
                              title="Delete hotel"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}
                        {ev.type === 'activity' && (
                          <div className="flex items-center gap-2">
                            {googleMapsLink && (
                              <a
                                href={googleMapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 hover:bg-purple-200 rounded-md transition-colors"
                                title="Open in Google Maps"
                                aria-label="Open in Google Maps"
                              >
                                <MapPinned className="w-4 h-4 text-gray-600" />
                              </a>
                            )}
                            <button
                              onClick={() => handleEditActivity(ev)}
                              className="p-2 hover:bg-purple-200 rounded-md transition-colors"
                              title="Edit activity"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() =>
                                deleteActivity(ev.id.replace(/-end$/, ''))
                              }
                              className="p-2 hover:bg-purple-200 rounded-md transition-colors"
                              title="Delete activity"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}
                        {ev.type === 'rental' && (
                          <div className="flex items-center gap-2">
                            {googleMapsLink && (
                              <a
                                href={googleMapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 hover:bg-orange-200 rounded-md transition-colors"
                                title="Open in Google Maps"
                                aria-label="Open in Google Maps"
                              >
                                <MapPinned className="w-4 h-4 text-gray-600" />
                              </a>
                            )}
                            <button
                              onClick={() => handleEditRental(ev)}
                              className="p-2 hover:bg-orange-200 rounded-md transition-colors"
                              title="Edit rental"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() =>
                                deleteRental(
                                  ev.id.replace(/-(pickup|dropoff)$/, ''),
                                )
                              }
                              className="p-2 hover:bg-orange-200 rounded-md transition-colors"
                              title="Delete rental"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        )}
                        {ev.type === 'rideshare' && (
                          <div className="flex items-center gap-2">
                            {googleMapsLink && (
                              <a
                                href={googleMapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 hover:bg-red-200 rounded-md transition-colors"
                                title="Open in Google Maps"
                                aria-label="Open in Google Maps"
                              >
                                <MapPinned className="w-4 h-4 text-gray-600" />
                              </a>
                            )}
                            <button
                              onClick={() => handleEditRideshare(ev)}
                              className="p-2 hover:bg-red-200 rounded-md transition-colors"
                              title="Edit rideshare"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() =>
                                deleteRideshare(
                                  ev.id.replace(/-(pickup|dropoff)$/, ''),
                                )
                              }
                              className="p-2 hover:bg-red-200 rounded-md transition-colors"
                              title="Delete rideshare"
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
                              <p>{formatDisplayLocation(ev.details.address)}</p>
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
                                    {formatDisplayLocation(ev.details.location)}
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
                          {ev.type === 'rideshare' &&
                            'providerName' in ev.details && (
                              <>
                                <p>
                                  <span className="font-medium">Provider:</span>{' '}
                                  {ev.details.providerName}
                                </p>
                                {'pickupTime' in ev.details &&
                                  ev.details.pickupTime && (
                                    <p>
                                      <span className="font-medium">
                                        Pickup:
                                      </span>{' '}
                                      {formatFullDateTime(
                                        ev.details.pickupTime,
                                      )}
                                    </p>
                                  )}
                                {'pickupLocation' in ev.details &&
                                  ev.details.pickupLocation && (
                                    <p>
                                      <span className="font-medium">
                                        Pickup:
                                      </span>{' '}
                                      {formatDisplayLocation(
                                        ev.details.pickupLocation,
                                      )}
                                    </p>
                                  )}
                                {'dropoffLocation' in ev.details &&
                                  ev.details.dropoffLocation && (
                                    <p>
                                      <span className="font-medium">
                                        Drop-off:
                                      </span>{' '}
                                      {formatDisplayLocation(
                                        ev.details.dropoffLocation,
                                      )}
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
        editingFlight={editingFlight}
        tripStart={parseLocalDate(selectedTrip.startDate)}
        tripEnd={parseLocalDate(selectedTrip.endDate)}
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
        editingActivity={editingActivity}
        tripStart={parseLocalDate(selectedTrip.startDate)}
        tripEnd={parseLocalDate(selectedTrip.endDate)}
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
        editingHotel={editingHotel}
        tripStart={parseLocalDate(selectedTrip.startDate)}
        tripEnd={parseLocalDate(selectedTrip.endDate)}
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
        editingRentalCar={editingRental}
        tripStart={parseLocalDate(selectedTrip.startDate)}
        tripEnd={parseLocalDate(selectedTrip.endDate)}
      />

      <AddRideshareDialog
        open={openForm === 'rideshare'}
        onOpenChange={(open) => {
          if (!open) setEditingRideshare(null)
          setOpenForm(open ? 'rideshare' : 'none')
        }}
        tripId={selectedTrip.id}
        defaultDate={
          activeDay ? new Date(activeDay) : new Date(selectedTrip.startDate)
        }
        editingRideshare={editingRideshare}
        tripStart={parseLocalDate(selectedTrip.startDate)}
        tripEnd={parseLocalDate(selectedTrip.endDate)}
      />

      <div className="lg:w-96 sticky top-6 h-[calc(100vh-3rem)]">
        <div className="w-full h-full rounded-lg overflow-hidden shadow border bg-white">
          <Map
            pins={[...tripPin, ...mapPins]}
            selectedPinId={selectedPinId}
            onPinClick={handlePinClick}
          />
        </div>
      </div>
    </div>
  )
}

/* ---------- helpers ---------- */

// parseLocalDate - parse a date string in local format
function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('T')[0].split('-').map(Number)
  return new Date(year, month - 1, day)
}

// getDateRange - get a range of dates
function getDateRange(start: string, end: string) {
  const arr: Date[] = []
  let cur = parseLocalDate(start)
  const last = parseLocalDate(end)
  while (cur <= last) {
    arr.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return arr
}

// sameDay - check if two dates are on the same day
function sameDay(a: string, b: Date) {
  const d1 = new Date(a)
  return (
    d1.getFullYear() === b.getFullYear() &&
    d1.getMonth() === b.getMonth() &&
    d1.getDate() === b.getDate()
  )
}

// formatDateKey - format a date key
function formatDateKey(d: Date) {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// formatReadableDate - format a date for display
function formatReadableDate(d: string | Date) {
  const date = typeof d === 'string' ? parseLocalDate(d) : d
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

// formatTime - format a time for display
function formatTime(t: string) {
  return new Date(t).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
}

// formatFullDateTime - format a date and time for display
function formatFullDateTime(t: string) {
  return new Date(t).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// isNumericText - check if a string is numeric
function isNumericText(value: string) {
  const trimmed = value.trim()
  return trimmed.length > 0 && Number.isFinite(Number(trimmed))
}

// isCoordinatePairText - check if a string is a coordinate pair
function isCoordinatePairText(value: string) {
  const pieces = value.split(',')
  return (
    pieces.length === 2 && isNumericText(pieces[0]) && isNumericText(pieces[1])
  )
}

// removeInlineCoordinatePair - remove a coordinate pair from a string
function removeInlineCoordinatePair(value: string, startIndex: number) {
  let index = startIndex

  while (index < value.length && '0123456789+-'.includes(value[index])) {
    index += 1
  }

  const firstPart = value.slice(startIndex, index)
  if (!isNumericText(firstPart)) {
    return null
  }

  let commaIndex = index
  while (commaIndex < value.length && value[commaIndex] === ' ') {
    commaIndex += 1
  }

  if (commaIndex >= value.length || value[commaIndex] !== ',') {
    return null
  }

  commaIndex += 1
  while (commaIndex < value.length && value[commaIndex] === ' ') {
    commaIndex += 1
  }

  const secondStart = commaIndex
  while (
    commaIndex < value.length &&
    '0123456789+-'.includes(value[commaIndex])
  ) {
    commaIndex += 1
  }

  const secondPart = value.slice(secondStart, commaIndex)
  if (!isNumericText(secondPart)) {
    return null
  }

  return {
    endIndex: commaIndex,
  }
}

// formatDisplayLocation - format a location for display
function formatDisplayLocation(value?: string | null) {
  const raw = String(value ?? '').trim()
  if (!raw) return ''

  let withoutCoordinates = ''
  let index = 0

  while (index < raw.length) {
    if (raw[index] === '(') {
      const closeIndex = raw.indexOf(')', index + 1)
      if (closeIndex !== -1) {
        const inner = raw.slice(index + 1, closeIndex)
        if (isCoordinatePairText(inner)) {
          index = closeIndex + 1
          continue
        }
      }
      withoutCoordinates += raw[index]
      index += 1
      continue
    }

    const inline = removeInlineCoordinatePair(raw, index)
    if (inline) {
      index = inline.endIndex
      continue
    }

    withoutCoordinates += raw[index]
    index += 1
  }

  withoutCoordinates = withoutCoordinates
    .split(' ')
    .filter(Boolean)
    .join(' ')
    .replace(' ,', ',')
    .trim()

  return withoutCoordinates || 'Location unavailable'
}

// eventsFromFlight - events from a flight
function eventsFromFlight(flight: Flight): PlannerEvent[] {
  const events: PlannerEvent[] = [
    {
      id: flight.id!,
      type: 'flight',
      title: flight.flightNumber
        ? `Flight ${flight.flightNumber} Departure`
        : 'Flight Departure',
      time: flight.departureTime,
      details: flight,
    },
  ]
  if (flight.arrivalTime) {
    events.push({
      id: `${flight.id}-landing`,
      type: 'flight',
      title: flight.flightNumber
        ? `Flight ${flight.flightNumber} Arrival`
        : 'Flight Arrival',
      time: flight.arrivalTime,
      details: flight,
    })
  }
  return events
}

// eventsFromHotel - events from a hotel
function eventsFromHotel(hotel: Hotel): PlannerEvent[] {
  return [
    {
      id: hotel.id!,
      type: 'hotel',
      title: 'Check-in',
      time: hotel.checkIn,
      location: hotel.address,
      details: hotel,
    },
    {
      id: `${hotel.id}-checkout`,
      type: 'hotel',
      title: 'Check-out',
      time: hotel.checkOut,
      location: hotel.address,
      details: hotel,
    },
  ]
}

// eventsFromActivity - events from an activity
function eventsFromActivity(activity: Activity, day: string): PlannerEvent[] {
  return [
    {
      id: activity.id!,
      type: 'activity',
      title: activity.name,
      time: activity.startTime ?? day,
      location: activity.location ?? undefined,
      details: activity,
    },
  ]
}

// eventsFromRentalCar - events from a rental car
function eventsFromRentalCar(rental: RentalCar): PlannerEvent[] {
  return [
    {
      id: rental.id!,
      type: 'rental',
      title: 'Rental Pickup',
      time: rental.pickupTime ?? new Date().toISOString(),
      details: rental,
    },
    {
      id: `${rental.id}-dropoff`,
      type: 'rental',
      title: 'Rental Drop-off',
      time: rental.dropoffTime ?? new Date().toISOString(),
      details: rental,
    },
  ]
}

// eventsFromRideshare - events from a rideshare
function eventsFromRideshare(rideshare: Rideshare): PlannerEvent[] {
  return [
    {
      id: rideshare.id!,
      type: 'rideshare',
      title: 'Rideshare Pickup',
      time: rideshare.pickupTime ?? new Date().toISOString(),
      details: rideshare,
    },
  ]
}

// getPinIdForEvent - get the map pin ID corresponding to a planner event
function getPinIdForEvent(ev: PlannerEvent): string | null {
  if (!ev.details) return null
  if (ev.type === 'activity') return (ev.details as Activity).id ?? null
  if (ev.type === 'hotel') return (ev.details as Hotel).id ?? null
  if (ev.type === 'flight') {
    const f = ev.details as Flight
    if (!f.id) return null
    return ev.id.endsWith('-landing') ? `${f.id}-arr` : `${f.id}-dep`
  }
  if (ev.type === 'rideshare') {
    const r = ev.details as Rideshare
    if (!r.id) return null
    return `${r.id}-pickup`
  }
  return null
}

// sortEvents - sort events by time
function sortEvents(evts: PlannerEvent[]): PlannerEvent[] {
  return [...evts].sort(
    (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
  )
}
