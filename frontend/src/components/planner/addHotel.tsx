import * as React from 'react'
import { useState, useEffect } from 'react'

import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface Hotel {
  id?: string
  tripId: string
  checkIn: string // YYYY-MM-DD
  checkOut: string // YYYY-MM-DD
  address: string
  roomNumber?: string | null
}

interface AddHotelDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tripId: string
  defaultDate: Date
  onAdd: (hotel: Hotel) => void
  editingHotel?: Hotel | null
  onUpdate?: (hotel: Hotel) => void
}

export function AddHotelDialog({
  open,
  onOpenChange,
  tripId,
  defaultDate,
  onAdd,
  editingHotel,
  onUpdate,
}: AddHotelDialogProps) {
  const isEditing = !!editingHotel

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [address, setAddress] = useState('')
  const [roomNumber, setRoomNumber] = useState('')
  const [saving, setSaving] = useState(false)

  // Reset / populate when dialog opens
  useEffect(() => {
    if (!open) return

    if (isEditing && editingHotel) {
      setCheckIn(editingHotel.checkIn.slice(0, 10))
      setCheckOut(editingHotel.checkOut.slice(0, 10))
      setAddress(editingHotel.address)
      setRoomNumber(editingHotel.roomNumber ?? '')
    } else {
      const dateStr = defaultDate.toISOString().slice(0, 10)
      setCheckIn(dateStr)
      setCheckOut(dateStr)
      setAddress('')
      setRoomNumber('')
    }
  }, [open, isEditing, editingHotel, defaultDate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload: Hotel = {
      tripId: isEditing && editingHotel ? editingHotel.tripId : tripId,
      checkIn,
      checkOut,
      address,
      roomNumber: roomNumber || null,
    }

    setSaving(true)
    try {
      if (isEditing && editingHotel && onUpdate) {
        // PUT /api/hotels/:id
        const res = await fetch(`/api/hotels/${editingHotel.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          console.error('Failed to update hotel', await res.text())
        } else {
          const updated: Hotel = await res.json()
          onUpdate(updated)
        }
      } else {
        // POST /api/hotels
        const res = await fetch('/api/hotels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          console.error('Failed to create hotel', await res.text())
          return
        }

        const created: Hotel = await res.json()
        onAdd(created)
      }

      onOpenChange(false)
    } catch (err) {
      console.error('Error saving hotel:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="checkIn">Check-in Date *</Label>
            <Input
              id="checkIn"
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="checkOut">Check-out Date *</Label>
            <Input
              id="checkOut"
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 123 Main St, Anytown USA"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="roomNumber">Room Number</Label>
            <Input
              id="roomNumber"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="e.g. 205"
            />
          </div>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? isEditing
                  ? 'Saving…'
                  : 'Adding…'
                : isEditing
                  ? 'Save changes'
                  : 'Add hotel'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
