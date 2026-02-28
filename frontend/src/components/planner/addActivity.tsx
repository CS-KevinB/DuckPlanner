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
import {
  Dialog,
  DialogContent,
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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'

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

interface AddActivityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate: Date
  tripId: string
  editingActivity?: Activity | null
}

const formSchema = z.object({
  name: z.string().min(1),
  location: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  notes: z.string(),
})

async function createActivityFn({ activity }: { activity: Activity }) {
  const response = await fetch('/api/activities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activity),
  })
  if (!response.ok) {
    throw new Error(`Failed to add activity: ${response.statusText}`)
  }
  return response.json()
}

async function updateActivityFn({ activity }: { activity: Activity }) {
  const response = await fetch(`/api/activities/${activity.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activity),
  })
  if (!response.ok) {
    throw new Error(`Failed to update activity: ${response.statusText}`)
  }
  return response.json()
}

export function AddActivityDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  editingActivity,
}: AddActivityDialogProps) {
  const isEditing = !!editingActivity
  const queryClient = useQueryClient()

  const [startTime, setStartTime] = useState<Date | null>(defaultDate)
  const [endTime, setEndTime] = useState<Date | null>(defaultDate)

  const fallbackDate = useMemo(() => new Date().toISOString(), [])

  const { mutate: createActivity } = useMutation({
    mutationFn: createActivityFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['activities', 'trip', tripId],
      })
      onOpenChange(false)
      toast.success('Activity created successfully')
    },
  })

  const { mutate: updateActivity } = useMutation({
    mutationFn: updateActivityFn,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['activities', 'trip', tripId],
      })
      onOpenChange(false)
      toast.success('Activity updated successfully')
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: editingActivity?.name ?? '',
      location: editingActivity?.location ?? '',
      startTime: editingActivity?.startTime ?? fallbackDate,
      endTime: editingActivity?.endTime ?? fallbackDate,
      notes: editingActivity?.notes ?? '',
    },
    values: {
      name: editingActivity?.name ?? '',
      location: editingActivity?.location ?? '',
      startTime: editingActivity?.startTime ?? fallbackDate,
      endTime: editingActivity?.endTime ?? fallbackDate,
      notes: editingActivity?.notes ?? '',
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (editingActivity) {
      updateActivity({ activity: { ...data, tripId, id: editingActivity.id } })
    } else {
      createActivity({ activity: { ...data, tripId } })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Activity' : 'Add Activity'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
              {/* Activity Name */}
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

              {/* Start Time */}
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <Label>Start Time</Label>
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
                          {formatDateTimeButton(new Date(field.value))}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={startTime ?? defaultDate}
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

              {/* End Time */}
              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <Label>End Time</Label>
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
                          {formatDateTimeButton(new Date(field.value))}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={endTime ?? defaultDate}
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

              {/* Notes */}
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
