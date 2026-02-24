import * as React from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface RentalCar {
  id?: string
  tripId: string
  name: string
  pickupTime?: string | null
  dropoffTime?: string | null
  notes?: string | null
}

interface AddRentalCarDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  onAdd: (rentalCar: RentalCar) => void
  editingRentalCar?: RentalCar | null
  onUpdate?: (rentalCar: RentalCar) => void
}

export function AddRentalCarDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  onAdd,
  editingRentalCar,
  onUpdate,
}: AddRentalCarDialogProps) {
  const isEditing = !!editingRentalCar

  const [name, setName] = React.useState('')
  const [pickupTime, setPickupTime] = React.useState<Date | null>(defaultDate)
  const [dropoffTime, setDropoffTime] = React.useState<Date | null>(null)
  const [notes, setNotes] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!open) return

    if (isEditing && editingRentalCar) {
      setName(editingRentalCar.name)
      setPickupTime(
        editingRentalCar.pickupTime
          ? new Date(editingRentalCar.pickupTime)
          : defaultDate,
      )
      setDropoffTime(
        editingRentalCar.dropoffTime
          ? new Date(editingRentalCar.dropoffTime)
          : null,
      )
      setNotes(editingRentalCar.notes ?? '')
    } else {
      setName('')
      setPickupTime(defaultDate)
      setDropoffTime(null)
      setNotes('')
    }
  }, [open, isEditing, editingRentalCar, defaultDate])

  const formatDateTimeButton = (value: Date | null) => {
    if (!value) return 'Select date & time'
    return format(value, 'Pp')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !pickupTime) return

    if (dropoffTime && dropoffTime < pickupTime) {
      alert('Dropoff time must be after pickup time!')
      return
    }

    setSaving(true)
    try {
      const pickupTimeIso = pickupTime.toISOString()
      const dropoffTimeIso = dropoffTime ? dropoffTime.toISOString() : null

      if (isEditing && editingRentalCar && onUpdate) {
        // PUT /api/rentalCars/:id
        const res = await fetch(`/api/rentalCars/${editingRentalCar.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tripId: editingRentalCar.tripId,
            name: name.trim(),
            pickupTime: pickupTimeIso,
            dropoffTime: dropoffTimeIso,
            notes: notes.trim() || null,
          }),
        })

        if (!res.ok) {
          console.error('Failed to update rental car', await res.text())
        } else {
          const updated: RentalCar = await res.json()
          onUpdate(updated)
        }
      } else {
        // POST /api/rentalCars
        const res = await fetch('/api/rentalCars', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tripId,
            name: name.trim(),
            pickupTime: pickupTimeIso,
            dropoffTime: dropoffTimeIso,
            notes: notes.trim() || null,
          }),
        })

        if (!res.ok) {
          console.error('Failed to create rental car', await res.text())
          return
        }

        const created: RentalCar = await res.json()
        onAdd(created)
      }

      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  const updateDateWithTime = (baseDate: Date | null, newDate: Date): Date => {
    if (!baseDate) return newDate
    const d = new Date(newDate)
    d.setHours(baseDate.getHours(), baseDate.getMinutes(), 0, 0)
    return d
  }

  const updateTimeOnDate = (
    baseDate: Date | null,
    timeValue: string,
    fallback: Date,
  ): Date => {
    const [hStr, mStr] = timeValue.split(':')
    const h = Number(hStr ?? '0')
    const m = Number(mStr ?? '0')
    const d = new Date(baseDate ?? fallback)
    d.setHours(h, m, 0, 0)
    return d
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Rental Car' : 'Add Rental Car'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            {/* Rental Car Name */}
            <div className="space-y-2">
              <Label>Rental Car Name</Label>
              <Input
                placeholder="e.g., Hertz SUV, Enterprise Sedan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Pickup Time */}
            <div className="space-y-2">
              <Label>Pickup Time</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !pickupTime && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formatDateTimeButton(pickupTime)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={pickupTime ?? defaultDate}
                    onSelect={(date) => {
                      if (!date) return
                      setPickupTime((prev) => updateDateWithTime(prev, date))
                    }}
                    initialFocus
                  />
                  <div className="flex items-center gap-2 p-3 border-t">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={pickupTime ? format(pickupTime, 'HH:mm') : ''}
                      onChange={(e) =>
                        setPickupTime((prev) =>
                          updateTimeOnDate(prev, e.target.value, defaultDate),
                        )
                      }
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Dropoff Time */}
            <div className="space-y-2">
              <Label>Dropoff Time</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dropoffTime && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formatDateTimeButton(dropoffTime)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dropoffTime ?? pickupTime ?? defaultDate}
                    onSelect={(date) => {
                      if (!date) return
                      setDropoffTime((prev) => updateDateWithTime(prev, date))
                    }}
                    initialFocus
                  />
                  <div className="flex items-center gap-2 p-3 border-t">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={dropoffTime ? format(dropoffTime, 'HH:mm') : ''}
                      onChange={(e) =>
                        setDropoffTime((prev) =>
                          updateTimeOnDate(
                            prev,
                            e.target.value,
                            pickupTime ?? defaultDate,
                          ),
                        )
                      }
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                placeholder="Add any additional details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button type="submit" className="w-full" disabled={saving}>
              {saving
                ? isEditing
                  ? 'Saving…'
                  : 'Adding…'
                : isEditing
                  ? 'Save changes'
                  : 'Add Rental Car'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
