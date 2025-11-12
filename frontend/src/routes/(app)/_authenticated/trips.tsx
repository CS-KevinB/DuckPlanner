import { useSession } from '@/lib/auth-client'
import { createFileRoute } from '@tanstack/react-router'
import React, { useState, useEffect } from 'react'

export const Route = createFileRoute('/(app)/_authenticated/trips')({
  component: RouteComponent,
})

interface TripAttendee {
  id: string
  name: string
  email: string
}

interface Trip {
  id: string
  name: string
  startDate: string
  endDate: string
  attendees?: TripAttendee[]
  notes?: string
  image?: string
}

function RouteComponent() {
  const { data } = useSession()
  const user = data?.user

  const [trips, setTrips] = useState<Trip[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    attendees: '',
    notes: '',
    image: '',
  })

  if (!user) {
    return null
  }

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        //GET request from router
        const res = await fetch(`/api/trips?userId=${user.id}`)
        const data = await res.json()
        setTrips(data)
      } catch (error) {
        console.error(error)
      }
    }
    fetchTrips()
  }, [user])

  const resetForm = () => {
    setFormData({
      name: '',
      startDate: '',
      endDate: '',
      attendees: '',
      notes: '',
      image: '',
    })
    setEditingTrip(null)
    setIsDialogOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const tripPayload = {
      userId: user.id,
      name: formData.name,
      startDate: formData.startDate,
      endDate: formData.endDate,
      notes: formData.notes || null,
      image: formData.image || null,
      //ATTENDEES NEEDS TO BE CHANGED ONCE WE GET FRIENDS WORKING
      attendees: [],
    }

    try {
      if (editingTrip) {
        // Update existing trip
        //PUT request from router
        const res = await fetch(`/api/trips/${editingTrip.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(tripPayload),
        })
        const updatedTrip = await res.json()
        setTrips(
          trips.map((trip) =>
            trip.id === editingTrip.id ? updatedTrip : trip,
          ),
        )
      } else {
        // Create new trip
        //POST request from router
        const res = await fetch(`/api/trips`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(tripPayload),
        })
        const newTrip = await res.json()
        setTrips([...trips, newTrip])
      }
      resetForm()
    } catch (error) {
      console.error('Failed to save trip', error)
    }
  }

  const handleEdit = (trip: Trip) => {
    setEditingTrip(trip)
    setFormData({
      name: trip.name,
      startDate: trip.startDate.split('T')[0], // Format date for input
      endDate: trip.endDate.split('T')[0], // Format date for input
      attendees: trip.attendees?.map((a) => a.name).join(', ') || '',
      notes: trip.notes || '',
      image: trip.image || '',
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (tripId: string) => {
    try {
      //DELETE request from router
      await fetch(`/api/trips/${tripId}`, { method: 'DELETE' })
      setTrips(trips.filter((trip) => trip.id !== tripId))
    } catch (error) {
      console.error('Failed to delete trip', error)
    }
  }

  const getDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = end.getTime() - start.getTime()
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1
    return days === 1 ? '1 day' : `${days} days`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-start justify-between w-full gap-20">
        <div className="flex-shrink-0">
          <h1>My Trips</h1>
          <p className="text-gray-500">
            Plan and manage your travel adventures
          </p>
        </div>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded whitespace-nowrap flex-shrink-0"
          onClick={() => {
            resetForm()
            setIsDialogOpen(true)
          }}
        >
          Create New Trip
        </button>
      </div>

      {/* Create/Edit Trip Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">
              {editingTrip ? 'Edit Trip' : 'Create New Trip'}
            </h2>
            <form className="space-y-3" onSubmit={handleSubmit}>
              <div>
                <label className="block mb-1">Trip Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className="w-full border px-2 py-1 rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    required
                    className="w-full border px-2 py-1 rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1">End Date *</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    min={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                    required
                    className="w-full border px-2 py-1 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">Attendees (display only)</label>
                <input
                  type="text"
                  value={formData.attendees}
                  onChange={(e) =>
                    setFormData({ ...formData, attendees: e.target.value })
                  }
                  placeholder="Enter names separated by commas"
                  className="w-full border px-2 py-1 rounded"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">
                  Note: Attendee management needs to be implemented with user
                  selection
                </p>
              </div>

              <div>
                <label className="block mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Additional notes about your trip"
                />
              </div>

              <div>
                <label className="block mb-1">Image URL</label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Optional image URL"
                />
              </div>

              <div className="flex justify-end gap-2 mt-3">
                <button
                  type="button"
                  className="px-4 py-2 border rounded"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  {editingTrip ? 'Update Trip' : 'Create Trip'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trips List */}
      <div className="grid gap-4">
        {trips.length === 0 ? (
          <p className="text-gray-500">No trips planned yet.</p>
        ) : (
          trips.map((trip) => (
            <div
              key={trip.id}
              className="border p-4 rounded shadow flex flex-col gap-2"
            >
              {trip.image && (
                <img
                  src={trip.image}
                  alt={trip.name}
                  className="w-full h-40 object-cover rounded"
                />
              )}
              <h3 className="font-bold">{trip.name}</h3>
              <p>
                {formatDate(trip.startDate)} to {formatDate(trip.endDate)} (
                {getDuration(trip.startDate, trip.endDate)})
              </p>
              {trip.attendees && trip.attendees.length > 0 && (
                <p>Attendees: {trip.attendees.map((a) => a.name).join(', ')}</p>
              )}
              {trip.notes && <p>Notes: {trip.notes}</p>}
              <div className="flex gap-2 mt-2">
                <button
                  className="px-2 py-1 border rounded"
                  onClick={() => handleEdit(trip)}
                >
                  Edit
                </button>
                <button
                  className="px-2 py-1 border rounded bg-red-500 text-white"
                  onClick={() => handleDelete(trip.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="justify-center">
        <div className="flex-shrink-0">
          <h1>Suggested Trips</h1>
          <p className="text-gray-500">AI generated trips coming soon!</p>
        </div>
      </div>
    </div>
  )
}
