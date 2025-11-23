import React, { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import type { DateRange } from 'react-day-picker'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ChevronDownIcon } from 'lucide-react'
import type { Trip } from './trip-card'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: Trip | null
  onSubmit: (
    payload: Omit<Trip, 'id' | 'attendees'> & { attendees?: string[] },
  ) => Promise<void>
}

export default function TripForm({
  open,
  onOpenChange,
  initial = null,
  onSubmit,
}: Props) {
  const [form, setForm] = useState({
    name: '',
    startDate: '',
    endDate: '',
    attendees: '',
    notes: '',
    image: '',
  })

  const [range, setRange] = useState<DateRange | undefined>(undefined)
  const [dateOpen, setDateOpen] = useState(false)

  //Allows us to control which month is displayed in the calendar and grey out days before and after months in the same week
  const [displayMonth, setDisplayMonth] = useState<Date>(
    range?.from ?? new Date(),
  )

  useEffect(() => {
    if (range?.from) setDisplayMonth(range.from)
  }, [range?.from])

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name,
        startDate: initial.startDate.split('T')[0],
        endDate: initial.endDate.split('T')[0],
        attendees: initial.attendees?.map((a) => a.name).join(', ') || '',
        notes: initial.notes || '',
        image: initial.image || '',
      })
      try {
        setRange({
          from: new Date(initial.startDate),
          to: new Date(initial.endDate),
        })
      } catch (e) {
        setRange(undefined)
      }
    } else {
      setForm({
        name: '',
        startDate: '',
        endDate: '',
        attendees: '',
        notes: '',
        image: '',
      })
      setRange(undefined)
    }
  }, [initial, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      name: form.name,
      startDate: form.startDate,
      endDate: form.endDate,
      notes: form.notes || undefined,
      image: form.image || undefined,
      attendees: [],
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 flex items-center justify-center z-50">
        <ScrollArea>
          <div className="p-6 rounded w-full max-w-md max-h-[90%] mx-auto">
            <DialogTitle className="text-lg font-bold mb-4 text-left">
              {initial ? 'Edit Trip' : 'Create New Trip'}
            </DialogTitle>
            <form className="space-y-3 w-full" onSubmit={handleSubmit}>
              <div>
                <label className="block mb-1">Trip Name *</label>
                <Input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full border px-2 py-1 rounded"
                />
              </div>

              <div>
                <Label htmlFor="dates" className="mb-1 block">
                  Dates *
                </Label>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      id="dates"
                      className="w-full justify-between font-normal"
                    >
                      {range && range.from && range.to
                        ? `${range.from.toLocaleDateString()} — ${range.to.toLocaleDateString()}`
                        : 'Select dates'}
                      <ChevronDownIcon />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto overflow-hidden p-0"
                    align="start"
                  >
                    <Calendar
                      mode="range"
                      selected={range ?? undefined}
                      showOutsideDays
                      // control which month is shown and update state when user navigates months
                      month={displayMonth}
                      onMonthChange={setDisplayMonth}
                      // disable any day that is not in the currently displayed month/year
                      disabled={(date: Date) =>
                        date.getMonth() !== displayMonth.getMonth() ||
                        date.getFullYear() !== displayMonth.getFullYear()
                      }
                      classNames={{
                        // Day class for days outside current month — adjust class key if your Calendar wrapper uses a different key
                        day_outside: 'text-gray-300 pointer-events-none',
                        today: 'bg-gray-100 text-gray-800 rounded-md',
                      }}
                      captionLayout="dropdown"
                      onSelect={(value) => {
                        const v = value as DateRange | undefined
                        setRange(v ?? undefined)
                        setForm({
                          ...form,
                          startDate: v?.from
                            ? v.from.toISOString().split('T')[0]
                            : '',
                          endDate: v?.to
                            ? v.to.toISOString().split('T')[0]
                            : '',
                        })
                        if (v && v.from && v.to) setDateOpen(false)
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <label className="block mb-1">Attendees (display only)</label>
                <Input
                  type="text"
                  value={form.attendees}
                  onChange={(e) =>
                    setForm({ ...form, attendees: e.target.value })
                  }
                  placeholder="Enter names separated by commas"
                  className="w-full border px-2 py-1 rounded"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">
                  Note: Attendee management needs to be implemented with user
                  selection
                </p>
              </div>

              <div>
                <label className="block mb-1">Notes</label>
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Additional notes about your trip"
                />
              </div>

              <div>
                <label className="block mb-1">Image URL</label>
                <Input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Optional image URL"
                />
              </div>

              <div className="flex justify-end gap-2 mt-3">
                <Button
                  type="button"
                  className="px-4 py-2 border rounded"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="px-4 py-2 bg-[var(--dark-blue)] text-white rounded"
                >
                  {initial ? 'Update Trip' : 'Create Trip'}
                </Button>
              </div>
            </form>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
