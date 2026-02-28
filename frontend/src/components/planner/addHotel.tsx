import * as React from 'react'
import { useState, useEffect, useMemo } from 'react'

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import z from 'zod'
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
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { CalendarIcon, Clock } from 'lucide-react'
import { Calendar } from '../ui/calendar'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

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
  editingHotel?: Hotel | null
}

const formSchema = z.object({
  checkIn: z.string().min(10, 'Check-in date is required'),
  checkOut: z.string().min(10, 'Check-out date is required'),
  address: z.string().min(1, 'Address is required'),
  roomNumber: z.string().optional(),
})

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

async function createHotelFn({ data }: { data: Hotel }) {
  const response = await fetch('/api/hotels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}

export function AddHotelDialog({
  open,
  onOpenChange,
  tripId,
  defaultDate,
  editingHotel,
}: AddHotelDialogProps) {
  const isEditing = !!editingHotel

  const [checkInDate, setCheckInDate] = useState<Date | null>(defaultDate)
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(defaultDate)

  const queryClient = useQueryClient()

  const fallbackDate = useMemo(() => new Date().toISOString(), [])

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
      checkIn: editingHotel?.checkIn ?? fallbackDate,
      checkOut: editingHotel?.checkOut ?? fallbackDate,
      address: editingHotel?.address ?? '',
      roomNumber: editingHotel?.roomNumber ?? '',
    },
    values: {
      checkIn: editingHotel?.checkIn ?? fallbackDate,
      checkOut: editingHotel?.checkOut ?? fallbackDate,
      address: editingHotel?.address ?? '',
      roomNumber: editingHotel?.roomNumber ?? '',
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (editingHotel && editingHotel.id) {
      updateHotel({ hotelId: editingHotel.id, data: { ...data, tripId } })
    } else {
      createHotel({ data: { ...data, tripId } })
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
          <DialogTitle>{isEditing ? 'Edit Hotel' : 'Add Hotel'}</DialogTitle>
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
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !checkInDate && 'text-muted-foreground',
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formatDateTimeButton(new Date(field.value))}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={checkInDate ?? defaultDate}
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
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !checkOutDate && 'text-muted-foreground',
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formatDateTimeButton(new Date(field.value))}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={checkOutDate ?? defaultDate}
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
                      <Input {...field} placeholder="e.g. 205" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => form.reset}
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
