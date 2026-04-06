/**
 * addNote.tsx - add note dialog
 */
import * as React from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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

export interface RentalCar {
  id?: string
  tripId: string
  name: string
  pickupTime?: string | null
  dropoffTime?: string | null
  notes?: string | null
}

// AddRentalCarDialogProps - props for the add rental car dialog
interface AddRentalCarDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  editingRentalCar?: RentalCar | null
  tripStart: Date
  tripEnd: Date
}

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  pickupTime: z.string(),
  dropoffTime: z.string(),
  notes: z.string(),
})

// clampToRange - clamp a date to a range
function clampToRange(date: Date, start: Date, end: Date): Date {
  if (date < start) return new Date(start)
  if (date > end) return new Date(end)
  return date
}

// updateRentalCarFn - update a rental car
async function updateRentalCarFn({
  rentalCarId,
  data,
}: {
  rentalCarId: string
  data: RentalCar
}) {
  const response = await fetch(`/api/rentalCars/${rentalCarId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// createRentalCarFn - create a rental car
async function createRentalCarFn({ data }: { data: RentalCar }) {
  const response = await fetch('/api/rentalCars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// AddRentalCarDialog - add rental car dialog
export function AddRentalCarDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  editingRentalCar,
  tripStart,
  tripEnd,
}: AddRentalCarDialogProps) {
  const isEditing = !!editingRentalCar
  const [pickupTime, setPickupTime] = React.useState<Date | null>(null)
  const [dropoffTime, setDropoffTime] = React.useState<Date | null>(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    if (!open) return
    const clampedPickup = clampToRange(
      editingRentalCar?.pickupTime
        ? new Date(editingRentalCar.pickupTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )
    const clampedDropoff = clampToRange(
      editingRentalCar?.dropoffTime
        ? new Date(editingRentalCar.dropoffTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )
    setPickupTime(clampedPickup)
    setDropoffTime(clampedDropoff)
    form.setValue('pickupTime', clampedPickup.toISOString())
    form.setValue('dropoffTime', clampedDropoff.toISOString())
  }, [open])

  const { mutate: updateRentalCar } = useMutation({
    mutationFn: updateRentalCarFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['rentals', 'trip', tripId],
      })
      toast.success('Rental car updated successfully')
      onOpenChange(false)
    },
  })

  const { mutate: createRentalCar } = useMutation({
    mutationFn: createRentalCarFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['rentals', 'trip', tripId],
      })
      toast.success('Rental car created successfully')
      onOpenChange(false)
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: editingRentalCar?.name ?? '',
      pickupTime: '',
      dropoffTime: '',
      notes: editingRentalCar?.notes ?? '',
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (!data.name || data.name.trim() === '') {
      toast.error('Name is required')
      return
    }

    if (!data.pickupTime) {
      toast.error('Pickup time is required')
      return
    }

    if (!data.dropoffTime) {
      toast.error('Dropoff time is required')
      return
    }

    const pickup = new Date(data.pickupTime)
    const dropoff = new Date(data.dropoffTime)

    if (dropoff <= pickup) {
      toast.error('Dropoff must be after pickup')
      return
    }

    if (editingRentalCar && editingRentalCar.id) {
      updateRentalCar({
        rentalCarId: editingRentalCar.id,
        data: { ...data, tripId },
      })
    } else {
      createRentalCar({ data: { ...data, tripId } })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Rental Car' : 'Add Rental Car'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Add or edit a rental car for this trip.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rental Car Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g. Hertz SUV" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="pickupTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pickup Time</FormLabel>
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
                          {formatDateTimeButton(
                            field.value ? new Date(field.value) : null,
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={pickupTime ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(pickupTime, date)
                            setPickupTime(newDate)
                            form.setValue('pickupTime', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={
                              pickupTime ? format(pickupTime, 'HH:mm') : ''
                            }
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                pickupTime,
                                e.target.value,
                                defaultDate,
                              )
                              setPickupTime(newDate)
                              form.setValue('pickupTime', newDate.toISOString())
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              <FormField
                name="dropoffTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dropoff Time</FormLabel>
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
                          {formatDateTimeButton(
                            field.value ? new Date(field.value) : null,
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={dropoffTime ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(
                              dropoffTime,
                              date,
                            )
                            setDropoffTime(newDate)
                            form.setValue('dropoffTime', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={
                              dropoffTime ? format(dropoffTime, 'HH:mm') : ''
                            }
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                dropoffTime,
                                e.target.value,
                                defaultDate,
                              )
                              setDropoffTime(newDate)
                              form.setValue(
                                'dropoffTime',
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
                name="notes"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Add any additional details..."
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
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
