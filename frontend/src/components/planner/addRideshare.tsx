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

// Rideshare - rideshare interface
export interface Rideshare {
  id?: string
  tripId: string
  providerName: string
  pickupTime?: string | null
  pickupLocation?: string | null
  dropoffLocation?: string | null
  notes?: string | null
  pickupLat?: number | null
  pickupLng?: number | null
  dropoffLat?: number | null
  dropoffLng?: number | null
}

// AddRideshareDialogProps - props for the add rideshare dialog
interface AddRideshareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  editingRideshare?: Rideshare | null
  tripStart: Date
  tripEnd: Date
}

const formSchema = z.object({
  providerName: z.string().min(1, 'Name is required'),
  pickupTime: z.string(),
  pickupLocation: z.string(),
  dropoffLocation: z.string(),
  notes: z.string(),
})

// clampToRange - clamp a date to a range
function clampToRange(date: Date, start: Date, end: Date): Date {
  if (date < start) return new Date(start)
  if (date > end) return new Date(end)
  return date
}

// updateRideshareFn - update a rideshare
async function updateRideshareFn({
  rideshareId,
  data,
}: {
  rideshareId: string
  data: Rideshare
}) {
  const response = await fetch(`/api/rideshare/${rideshareId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// createRideshareFn - create a rideshare
async function createRideshareFn({ data }: { data: Rideshare }) {
  const response = await fetch('/api/rideshare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// AddRideshareDialog - add rideshare dialog
export function AddRideshareDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  editingRideshare,
  tripStart,
  tripEnd,
}: AddRideshareDialogProps) {
  const isEditing = !!editingRideshare
  const [pickupTime, setPickupTime] = React.useState<Date | null>(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    if (!open) return
    const clampedPickup = clampToRange(
      editingRideshare?.pickupTime
        ? new Date(editingRideshare.pickupTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )

    setPickupTime(clampedPickup)
    form.setValue('pickupTime', clampedPickup.toISOString())
  }, [open])

  const { mutate: updateRideshare } = useMutation({
    mutationFn: updateRideshareFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['rideshare', 'trip', tripId],
      })
      toast.success('Rideshare updated successfully')
      onOpenChange(false)
    },
  })

  const { mutate: createRideshare } = useMutation({
    mutationFn: createRideshareFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['rideshare', 'trip', tripId],
      })
      toast.success('Rideshare created successfully')
      onOpenChange(false)
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      providerName: editingRideshare?.providerName ?? '',
      pickupTime: editingRideshare?.pickupTime ?? '',
      pickupLocation: editingRideshare?.pickupLocation ?? '',
      dropoffLocation: editingRideshare?.dropoffLocation ?? '',
      notes: editingRideshare?.notes ?? '',
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (editingRideshare && editingRideshare.id) {
      updateRideshare({
        rideshareId: editingRideshare.id,
        data: { ...data, tripId },
      })
    } else {
      createRideshare({ data: { ...data, tripId } })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Rideshare' : 'Add Rideshare'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Add or edit a rideshare for this trip.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              <FormField
                name="providerName"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rideshare Provider</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g. Uber, Lyft" />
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
                name="pickupLocation"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pickup Location</FormLabel>
                    <Input
                      {...field}
                      placeholder="e.g. 123 Main St, City, State"
                    />
                  </FormItem>
                )}
              />

              <FormField
                name="dropoffLocation"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Drop-off Location</FormLabel>
                    <Input
                      {...field}
                      placeholder="e.g. 123 Main St, City, State"
                    />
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
