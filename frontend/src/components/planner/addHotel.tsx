import * as React from 'react'
import { useState, useEffect } from 'react'

import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface Hotel {
  id?: string
  tripId: string
  checkIn: string
  checkOut: string
  address: string
  roomNumber?: string | null
}

interface AddHotelDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tripId: string
  defaultDate: Date
  onAdd: (hotel: Hotel) => void
}

export function AddHotelDialog({
  open,
  onOpenChange,
  tripId,
  defaultDate,
  onAdd,
}: AddHotelDialogProps) {
  const initialDate = defaultDate.toISOString().slice(0, 10)

  const [checkIn, setCheckIn] = useState(initialDate)
  const [checkOut, setCheckOut] = useState(initialDate)
  const [address, setAddress] = useState('')
  const [roomNumber, setRoomNumber] = useState('')

  useEffect(() => {
    if (open) {
      const dateStr = defaultDate.toISOString().slice(0, 10)
      setCheckIn(dateStr)
      setCheckOut(dateStr)
      setAddress('')
      setRoomNumber('')
    }
  }, [open, defaultDate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const hotelToSend: Hotel = {
      tripId,
      checkIn,
      checkOut,
      address,
      roomNumber: roomNumber || null,
    }

    try {
      const res = await fetch('/api/hotels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hotelToSend),
      })

      if (!res.ok) {
        console.error('Failed to create hotel')
        return
      }

      const savedHotel = await res.json()
      onAdd(savedHotel)
      onOpenChange(false)
    } catch (err) {
      console.error('Error saving hotel:', err)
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
              placeholder="Hotel address"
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
            <Button type="submit">Add hotel</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
