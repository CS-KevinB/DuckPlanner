import { createFileRoute, useParams, useNavigate } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import { useEffect, useState } from 'react'
import { AddEventDropdown } from '@/components/planner/addEvent'

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'

import { EditActivityPlan } from '@/components/planner/eventPlan'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Hotel, MapPin, Plane, Plus } from 'lucide-react'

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

  useEffect(() => {
    async function loadTrips() {
      if (!user) return

      const res = await fetch(`/api/trips?userId=${user.id}`)
      const data = await res.json()

      setTrips(data)

      const match = data.find((t: Trip) => t.id === tripId)
      setSelectedTrip(match)
    }

    loadTrips()
  }, [user, tripId])

  if (!selectedTrip) return <div className="p-6">Loading trip…</div>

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
                    setOpenForm(type)
                  }}
                />
              </div>

              <CardContent className="space-y-3">
                {dayEvents.length === 0 && (
                  <div className="py-6 text-center text-gray-500">
                    <Calendar className="w-6 h-6 mx-auto mb-2 opacity-50" />
                    No events planned for this day
                    <div>
                      <EditActivityPlan />
                    </div>
                  </div>
                )}

                {dayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 border rounded-md bg-gray-50 flex items-center gap-3"
                  >
                    {getIcon(ev.type)}
                    <div className="flex-1">
                      <p className="font-medium">{ev.title}</p>
                      <p className="text-xs text-gray-500">
                        {formatTime(ev.time)}
                        {ev.location ? ` • ${ev.location}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="w-96 sticky top-6 h-[calc(100vh-3rem)]">
        <div className="w-full h-full rounded-lg overflow-hidden shadow border bg-white">
          <Map />
        </div>
      </div>
    </div>
  )
}

function getDateRange(start: string, end: string) {
  const arr = []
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
