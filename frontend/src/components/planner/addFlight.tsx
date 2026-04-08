/**
 * addEvent.tsx - add event dialog
 */
import { format } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { Form, FormField, FormItem, FormLabel } from '../ui/form'

// Flight - flight interface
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

// AddFlightDialogProps - props for the add flight dialog
interface AddFlightDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  editingFlight?: Flight | null
  tripStart: Date
  tripEnd: Date
}

const formSchema = z.object({
  departureTime: z.string(),
  arrivalTime: z.string(),
  flightNumber: z.string(),
  seatNumber: z.string(),
  departureAirport: z.string(),
  arrivalAirport: z.string(),
})

// clampToRange - clamp a date to a range
function clampToRange(date: Date, start: Date, end: Date): Date {
  if (date < start) return new Date(start)
  if (date > end) return new Date(end)
  return date
}

// updateFlightFn - update a flight
async function updateFlightFn({
  flightId,
  data,
}: {
  flightId: string
  data: Flight
}) {
  const response = await fetch(`/api/flights/${flightId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// createFlightFn - create a flight
async function createFlightFn({ data }: { data: Flight }) {
  const response = await fetch('/api/flights', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// AddFlightDialog - add flight dialog
export function AddFlightDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  editingFlight,
  tripStart,
  tripEnd,
}: AddFlightDialogProps) {
  const isEditing = !!editingFlight
  const [departureDate, setDepartureDate] = useState<Date | null>(null)
  const [arrivalDate, setArrivalDate] = useState<Date | null>(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    if (!open) return
    const clampedDeparture = clampToRange(
      editingFlight?.departureTime
        ? new Date(editingFlight.departureTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )
    const clampedArrival = clampToRange(
      editingFlight?.arrivalTime
        ? new Date(editingFlight.arrivalTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )
    setDepartureDate(clampedDeparture)
    setArrivalDate(clampedArrival)
    form.setValue('departureTime', clampedDeparture.toISOString())
    form.setValue('arrivalTime', clampedArrival.toISOString())
  }, [open])

  const { mutate: updateFlight } = useMutation({
    mutationFn: updateFlightFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flights', 'trip', tripId] })
      toast.success('Flight updated successfully')
      onOpenChange(false)
    },
  })

  const { mutate: createFlight } = useMutation({
    mutationFn: createFlightFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flights', 'trip', tripId] })
      toast.success('Flight created successfully')
      onOpenChange(false)
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      departureTime: '',
      arrivalTime: '',
      flightNumber: editingFlight?.flightNumber ?? '',
      seatNumber: editingFlight?.seatNumber ?? '',
      departureAirport: editingFlight?.departureAirport ?? '',
      arrivalAirport: editingFlight?.arrivalAirport ?? '',
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (!data.departureTime) {
      toast.error('Departure time is required')
      return
    }

    if (!data.arrivalTime) {
      toast.error('Arrival time is required')
      return
    }

    if (!data.departureAirport || data.departureAirport.trim() === '') {
      toast.error('Departure airport/city is required')
      return
    }

    if (!data.arrivalAirport || data.arrivalAirport.trim() === '') {
      toast.error('Arrival airport/city is required')
      return
    }

    const departure = new Date(data.departureTime)
    const arrival = new Date(data.arrivalTime)

    if (arrival <= departure) {
      toast.error('Arrival time must be after departure time')
      return
    }

    if (editingFlight && editingFlight.id) {
      updateFlight({ flightId: editingFlight.id, data: { ...data, tripId } })
    } else {
      createFlight({ data: { ...data, tripId } })
    }
  }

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Flight' : 'Add Flight'}</DialogTitle>
          <DialogDescription className="sr-only">
            Add or edit a flight for this trip.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              {/* Departure time */}
              <FormField
                name="departureTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departure Time</FormLabel>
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
                          {formatDateTimeButton(
                            field.value ? new Date(field.value) : null,
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={departureDate ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(
                              departureDate,
                              date,
                            )
                            setDepartureDate(newDate)
                            form.setValue(
                              'departureTime',
                              newDate.toISOString(),
                            )
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={
                              departureDate
                                ? format(departureDate, 'HH:mm')
                                : ''
                            }
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                departureDate,
                                e.target.value,
                                defaultDate,
                              )
                              setDepartureDate(newDate)
                              form.setValue(
                                'departureTime',
                                newDate.toISOString(),
                              )
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              {/* Arrival time */}
              <FormField
                name="arrivalTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Arrival Time</FormLabel>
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
                          {formatDateTimeButton(
                            field.value ? new Date(field.value) : null,
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={arrivalDate ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(
                              arrivalDate,
                              date,
                            )
                            setArrivalDate(newDate)
                            form.setValue('arrivalTime', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={
                              arrivalDate ? format(arrivalDate, 'HH:mm') : ''
                            }
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                arrivalDate,
                                e.target.value,
                                defaultDate,
                              )
                              setArrivalDate(newDate)
                              form.setValue(
                                'arrivalTime',
                                newDate.toISOString(),
                              )
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              <FormField
                name="departureAirport"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departure Airport / City</FormLabel>
                    <Input placeholder="CLT / Charlotte Airport" {...field} />
                  </FormItem>
                )}
              />

              <FormField
                name="arrivalAirport"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Arrival Airport / City</FormLabel>
                    <Input placeholder="JFK / New York" {...field} />
                  </FormItem>
                )}
              />

              <FormField
                name="flightNumber"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flight Number</FormLabel>
                    <Input placeholder="EK 654" {...field} />
                  </FormItem>
                )}
              />

              <FormField
                name="seatNumber"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Seat Number</FormLabel>
                    <Input placeholder="12A" {...field} />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-4">
              <Button type="submit" className="w-full">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
