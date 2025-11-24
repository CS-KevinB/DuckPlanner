import { useEffect, useState } from 'react'
import { useSession } from '@/lib/auth-client'
import TripCard, { Trip as TripType } from './trip-card'
import TripForm from './trip-form'

export default function TripsView() {
  const { data } = useSession()
  const user = data?.user

  const [trips, setTrips] = useState<TripType[]>([])
  const [editingTrip, setEditingTrip] = useState<TripType>()

  useEffect(() => {
    if (!user) return
    const fetchTrips = async () => {
      try {
        const res = await fetch(`/api/trips?userId=${user.id}`)
        const data = await res.json()
        setTrips(data)
      } catch (e) {
        console.error(e)
      }
    }
    fetchTrips()
  }, [user])

  const handleCreateOrUpdate = async (
    payload: Omit<TripType, 'id' | 'attendees'> & { attendees?: string[] },
  ) => {
    try {
      if (editingTrip) {
        const res = await fetch(`/api/trips/${editingTrip.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, userId: user?.id }),
        })
        const updated = await res.json()
        setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      } else {
        const res = await fetch(`/api/trips`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, userId: user?.id }),
        })
        const created = await res.json()
        setTrips((prev) => [...prev, created])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setEditingTrip(undefined)
    }
  }

  const handleEdit = (trip: TripType) => {
    setEditingTrip(trip)
  }

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/trips/${id}`, { method: 'DELETE' })
      setTrips((prev) => prev.filter((t) => t.id !== id))
    } catch (e) {
      console.error(e)
    }
  }

  if (!user) return null

  return (
    <div>
      <div className="flex items-start justify-between w-full gap-20 mb-2">
        <div>
          <h1 className="text-2xl font-bold">My Trips</h1>
          <p className="text-(--gray)">
            Plan and manage your travel adventures
          </p>
        </div>
        <TripForm />
      </div>

      <div>
        {trips.length === 0 ? (
          <p className="text-(--gray)">No trips planned yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((t) => (
              <TripCard
                key={t.id}
                trip={t}
                onEdit={handleEdit}
                onArchive={() => {}}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
      <TripForm initial={editingTrip} />
    </div>
  )
}
