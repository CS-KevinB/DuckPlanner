import * as React from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface Flight {
  id?: string
  tripId: string
  departureTime: string
  arrivalTime?: string | null
  flightNumber?: string
  seatNumber?: string

  departureAirport?: string | null
  arrivalAirport?: string | null
  departureLat?: number | null
  departureLng?: number | null
  arrivalLat?: number | null
  arrivalLng?: number | null
}

interface AddFlightDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  onAdd: (flight: Flight) => void
  editingFlight?: Flight | null
  onUpdate?: (flight: Flight) => void
}

export function AddFlightDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  onAdd,
  editingFlight,
  onUpdate,
}: AddFlightDialogProps) {
  const isEditing = !!editingFlight

  const [departureDate, setDepartureDate] = React.useState<Date | null>(
    defaultDate,
  )
  const [arrivalDate, setArrivalDate] = React.useState<Date | null>(null)

  const [departureAirport, setDepartureAirport] = React.useState('')
  const [arrivalAirport, setArrivalAirport] = React.useState('')

  const [flightNumber, setFlightNumber] = React.useState('')
  const [seatNumber, setSeatNumber] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  // when dialog opens, populate fields
  React.useEffect(() => {
    if (!open) return

    if (isEditing && editingFlight) {
      setDepartureDate(new Date(editingFlight.departureTime))
      setArrivalDate(
        editingFlight.arrivalTime ? new Date(editingFlight.arrivalTime) : null,
      )
      setFlightNumber(editingFlight.flightNumber ?? '')
      setSeatNumber(editingFlight.seatNumber ?? '')

      setDepartureAirport(editingFlight.departureAirport ?? '')
      setArrivalAirport(editingFlight.arrivalAirport ?? '')
    } else {
      setDepartureDate(defaultDate)
      setArrivalDate(null)
      setFlightNumber('')
      setSeatNumber('')

      setDepartureAirport('')
      setArrivalAirport('')
    }
  }, [open, isEditing, editingFlight, defaultDate])

  const formatDateTimeButton = (value: Date | null) => {
    if (!value) return 'Select date & time'
    return format(value, 'Pp')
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!departureDate) return

    setSaving(true)
    try {
      const departureIso = departureDate.toISOString()
      const arrivalIso = arrivalDate ? arrivalDate.toISOString() : null

      const payload = {
        tripId: isEditing && editingFlight ? editingFlight.tripId : tripId,
        departureTime: departureIso,
        arrivalTime: arrivalIso,
        flightNumber: flightNumber || null,
        seatNumber: seatNumber || null,

        departureAirport: departureAirport || null,
        arrivalAirport: arrivalAirport || null,
      }

      if (isEditing && editingFlight && onUpdate) {
        // PUT /api/flights/:id
        const res = await fetch(`/api/flights/${editingFlight.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          console.error('Failed to update flight', await res.text())
        } else {
          const updated: Flight = await res.json()
          onUpdate(updated)
        }
      } else {
        // POST /api/flights
        const res = await fetch('/api/flights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          console.error('Failed to create flight', await res.text())
          return
        }

        const created: Flight = await res.json()
        onAdd(created)
      }

      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            {/* Departure time */}
            <div className="space-y-2">
              <Label>Departure Time</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !departureDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formatDateTimeButton(departureDate)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={departureDate ?? defaultDate}
                    onSelect={(date) => {
                      if (!date) return
                      setDepartureDate((prev) => updateDateWithTime(prev, date))
                    }}
                    initialFocus
                  />
                  <div className="flex items-center gap-2 p-3 border-t">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={
                        departureDate ? format(departureDate, 'HH:mm') : ''
                      }
                      onChange={(e) =>
                        setDepartureDate((prev) =>
                          updateTimeOnDate(prev, e.target.value, defaultDate),
                        )
                      }
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Arrival time */}
            <div className="space-y-2">
              <Label>Arrival Time</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !arrivalDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formatDateTimeButton(arrivalDate)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={arrivalDate ?? departureDate ?? defaultDate}
                    onSelect={(date) => {
                      if (!date) return
                      setArrivalDate((prev) => updateDateWithTime(prev, date))
                    }}
                    initialFocus
                  />
                  <div className="flex items-center gap-2 p-3 border-t">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={arrivalDate ? format(arrivalDate, 'HH:mm') : ''}
                      onChange={(e) =>
                        setArrivalDate((prev) =>
                          updateTimeOnDate(
                            prev,
                            e.target.value,
                            departureDate ?? defaultDate,
                          ),
                        )
                      }
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Departure Airport / City</Label>
              <Input
                placeholder="CLT / Charlotte Airport"
                value={departureAirport}
                onChange={(e) => setDepartureAirport(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Arrival Airport / City</Label>
              <Input
                placeholder="JFK / New York"
                value={arrivalAirport}
                onChange={(e) => setArrivalAirport(e.target.value)}
              />
            </div>

            {/* Flight number */}
            <div className="space-y-2">
              <Label>Flight Number</Label>
              <Input
                placeholder="EK 654"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
              />
            </div>

            {/* Seat number */}
            <div className="space-y-2">
              <Label>Seat Number</Label>
              <Input
                placeholder="12A"
                value={seatNumber}
                onChange={(e) => setSeatNumber(e.target.value)}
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
                  : 'Add flight'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
