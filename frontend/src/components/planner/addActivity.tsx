/**
 * addActivity.tsx - add activity dialog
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

// Activity - activity interface
export interface Activity {
  id?: string
  tripId: string
  name: string
  startTime?: string | null
  endTime?: string | null
  notes?: string | null
  location?: string | null
  lat?: number | null
  lng?: number | null
}

// AddActivityDialogProps - props for the add activity dialog
interface AddActivityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  editingActivity?: Activity | null
  tripStart: Date
  tripEnd: Date
}

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  location: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  notes: z.string(),
})

// clampToRange - clamp a date to a range
function clampToRange(date: Date, start: Date, end: Date): Date {
  if (date < start) return new Date(start)
  if (date > end) return new Date(end)
  return date
}

// updateActivityFn - update an activity
async function updateActivityFn({
  activityId,
  data,
}: {
  activityId: string
  data: Activity
}) {
  const response = await fetch(`/api/activities/${activityId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// createActivityFn - create an activity
async function createActivityFn({ data }: { data: Activity }) {
  const response = await fetch('/api/activities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

// AddActivityDialog - add activity dialog
export function AddActivityDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  editingActivity,
  tripStart,
  tripEnd,
}: AddActivityDialogProps) {
  const isEditing = !!editingActivity
  const [startTime, setStartTime] = React.useState<Date | null>(null)
  const [endTime, setEndTime] = React.useState<Date | null>(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    if (!open) return
    const clampedStart = clampToRange(
      editingActivity?.startTime
        ? new Date(editingActivity.startTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )
    const clampedEnd = clampToRange(
      editingActivity?.endTime
        ? new Date(editingActivity.endTime)
        : defaultDate,
      tripStart,
      tripEnd,
    )
    setStartTime(clampedStart)
    setEndTime(clampedEnd)
    form.setValue('startTime', clampedStart.toISOString())
    form.setValue('endTime', clampedEnd.toISOString())
  }, [open])

  const { mutate: updateActivity } = useMutation({
    mutationFn: updateActivityFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['activities', 'trip', tripId],
      })
      toast.success('Activity updated successfully')
      onOpenChange(false)
    },
  })

  const { mutate: createActivity } = useMutation({
    mutationFn: createActivityFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['activities', 'trip', tripId],
      })
      toast.success('Activity created successfully')
      onOpenChange(false)
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      name: editingActivity?.name ?? '',
      location: editingActivity?.location ?? '',
      startTime: editingActivity?.startTime ?? '',
      endTime: editingActivity?.endTime ?? '',
      notes: editingActivity?.notes ?? '',
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (!data.name || data.name.trim() === '') {
      toast.error('Name is required')
      return
    }

    if (!data.startTime) {
      toast.error('Start time is required')
      return
    }

    if (!data.endTime) {
      toast.error('End time is required')
      return
    }

    const start = new Date(data.startTime)
    const end = new Date(data.endTime)

    if (end <= start) {
      toast.error('End time must be after start time')
      return
    }

    if (editingActivity && editingActivity.id) {
      updateActivity({
        activityId: editingActivity.id,
        data: { ...data, tripId },
      })
    } else {
      createActivity({ data: { ...data, tripId } })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Activity' : 'Add Activity'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Add or edit an activity for this trip.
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
                    <FormLabel>Activity</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="location"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 123 Main St, Anytown USA"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="startTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !startTime && 'text-muted-foreground',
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
                          selected={startTime ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(startTime, date)
                            setStartTime(newDate)
                            form.setValue('startTime', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={startTime ? format(startTime, 'HH:mm') : ''}
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                startTime,
                                e.target.value,
                                defaultDate,
                              )
                              setStartTime(newDate)
                              form.setValue('startTime', newDate.toISOString())
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              <FormField
                name="endTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !endTime && 'text-muted-foreground',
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
                          selected={endTime ?? undefined}
                          disabled={{
                            before: new Date(tripStart),
                            after: new Date(tripEnd),
                          }}
                          onSelect={(date) => {
                            if (!date) return
                            const newDate = updateDateWithTime(endTime, date)
                            setEndTime(newDate)
                            form.setValue('endTime', newDate.toISOString())
                          }}
                        />
                        <div className="flex items-center gap-2 p-3 border-t">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <Input
                            type="time"
                            value={endTime ? format(endTime, 'HH:mm') : ''}
                            onChange={(e) => {
                              const newDate = updateTimeOnDate(
                                endTime,
                                e.target.value,
                                defaultDate,
                              )
                              setEndTime(newDate)
                              form.setValue('endTime', newDate.toISOString())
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
                      <Input {...field} />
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
