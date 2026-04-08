/**
 * addRentalCar.tsx - add rental car dialog
 */
import * as React from 'react'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  cn,
  formatDateTimeButton,
  updateDateWithTime,
  updateTimeOnDate,
} from '@/lib/utils'
import z from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'

// Hotel - hotel interface
export interface Hotel {
  id?: string
  tripId: string
  checkIn: string
  checkOut: string
  address: string
  roomNumber?: string | null
}

// AddHotelDialogProps - props for the add hotel dialog
interface AddHotelDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tripId: string
  defaultDate: Date
  editingHotel?: Hotel | null
  tripStart: Date
  tripEnd: Date
}

const formSchema = z.object({
  checkIn: z.string().min(1, 'Check-in date is required'),
  checkOut: z.string().min(1, 'Check-out date is required'),
  address: z.string().min(1, 'Address is required'),
  roomNumber: z.string().optional(),
})

// clampToRange - clamp a date to a range
function clampToRange(date: Date, start: Date, end: Date): Date {
  if (date < start) return new Date(start)
  if (date > end) return new Date(end)
  return date
}

// updateHotelFn - update a hotel
async function updateHotelFn({
  hotelId,
  data,
}: {
  hotelId: string
  data: Hotel
}) {
  const response = await fetch(`/api/hotels/${hotelId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// createHotelFn - create a hotel
async function createHotelFn({ data }: { data: Hotel }) {
  const response = await fetch('/api/hotels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// AddHotelDialog - add hotel dialog
export function AddHotelDialog({
  open,
  onOpenChange,
  tripId,
  defaultDate,
  editingHotel,
  tripStart,
  tripEnd,
}: AddHotelDialogProps) {
  const isEditing = !!editingHotel
  const [checkInDate, setCheckInDate] = React.useState<Date | null>(null)
  const [checkOutDate, setCheckOutDate] = React.useState<Date | null>(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    if (!open) return
    const clampedCheckIn = clampToRange(
      editingHotel?.checkIn ? new Date(editingHotel.checkIn) : defaultDate,
      tripStart,
      tripEnd,
    )
    const clampedCheckOut = clampToRange(
      editingHotel?.checkOut ? new Date(editingHotel.checkOut) : defaultDate,
      tripStart,
      tripEnd,
    )
    setCheckInDate(clampedCheckIn)
    setCheckOutDate(clampedCheckOut)
    form.setValue('checkIn', clampedCheckIn.toISOString())
    form.setValue('checkOut', clampedCheckOut.toISOString())
  }, [open])

  const { mutate: updateHotel } = useMutation({
    mutationFn: updateHotelFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels', 'trip', tripId] })
      toast.success('Hotel updated successfully')
      onOpenChange(false)
    },
  })

  const { mutate: createHotel } = useMutation({
    mutationFn: createHotelFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels', 'trip', tripId] })
      toast.success('Hotel created successfully')
      onOpenChange(false)
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      checkIn: '',
      checkOut: '',
      address: editingHotel?.address ?? '',
      roomNumber: editingHotel?.roomNumber ?? '',
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (!data.checkIn) {
      toast.error('Check-in date is required')
      return
    }

    if (!data.checkOut) {
      toast.error('Check-out date is required')
      return
    }

    if (!data.address || data.address.trim() === '') {
      toast.error('Address is required')
      return
    }

    const checkIn = new Date(data.checkIn)
    const checkOut = new Date(data.checkOut)

    if (checkOut <= checkIn) {
      toast.error('Check-out must be after check-in')
      return
    }

    if (editingHotel && editingHotel.id) {
      updateHotel({ hotelId: editingHotel.id, data: { ...data, tripId } })
    } else {
      createHotel({ data: { ...data, tripId } })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Hotel' : 'Add Hotel'}</DialogTitle>
          <DialogDescription className="sr-only">
            Add or edit a hotel stay for this trip.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              <FormField
                name="checkIn"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Check-in Date *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          data-testid="hotel-checkin-trigger"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !checkInDate && 'text-muted-foreground',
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
                          selected={checkInDate ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(
                              checkInDate,
                              date,
                            )
                            setCheckInDate(newDate)
                            form.setValue('checkIn', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={
                              checkInDate ? format(checkInDate, 'HH:mm') : ''
                            }
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                checkInDate,
                                e.target.value,
                                defaultDate,
                              )
                              setCheckInDate(newDate)
                              form.setValue('checkIn', newDate.toISOString())
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              <FormField
                name="checkOut"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Check-out Date *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          data-testid="hotel-checkout-trigger"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !checkOutDate && 'text-muted-foreground',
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
                          selected={checkOutDate ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(
                              checkOutDate,
                              date,
                            )
                            setCheckOutDate(newDate)
                            form.setValue('checkOut', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={
                              checkOutDate ? format(checkOutDate, 'HH:mm') : ''
                            }
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                checkOutDate,
                                e.target.value,
                                defaultDate,
                              )
                              setCheckOutDate(newDate)
                              form.setValue('checkOut', newDate.toISOString())
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              <FormField
                name="address"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="hotel-address-input"
                        placeholder="e.g. 123 Main St, Anytown USA"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="roomNumber"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room Number</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="hotel-room-input"
                        placeholder="e.g. 205"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="hotel-submit-button">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
