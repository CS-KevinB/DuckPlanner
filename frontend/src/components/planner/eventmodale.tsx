import React, { useEffect, useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ChevronDownIcon } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import dayjs from 'dayjs'

type EventKind = 'general' | 'flight' | 'meeting' | 'reminder'

type FieldKey =
  | 'title'
  | 'description'
  | 'date'
  | 'time'
  | 'location'
  | 'airline'
  | 'flightNumber'
  | 'notes'
  | 'priority'
  | 'typeSelect'

type FieldConfig = {
  key: FieldKey
  label: string
  placeholder?: string
  required?: boolean
  type?: 'text' | 'textarea' | 'date' | 'time' | 'select'
  options?: string[] // for select
}

export type EventPayload = {
  kind: EventKind
  title?: string
  description?: string
  date?: string // ISO yyyy-mm-dd
  time?: string // hh:mm
  location?: string
  airline?: string
  flightNumber?: string
  notes?: string
  priority?: 'Low' | 'Medium' | 'High'
}

interface Props {
  kind: EventKind
  open: boolean
  initial?: Partial<EventPayload> | null
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: EventPayload) => Promise<void> | void
  // optional override for fields shown for this kind
  fieldsForKind?: Record<EventKind, FieldConfig[]>
}

const defaultFieldMap: Record<EventKind, FieldConfig[]> = {
  general: [
    {
      key: 'title',
      label: 'Event Title *',
      required: true,
      placeholder: 'Enter event title',
    },
    {
      key: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Event description',
    },
    { key: 'date', label: 'Date *', required: true, type: 'date' },
    { key: 'time', label: 'Time *', required: true, type: 'time' },
    { key: 'location', label: 'Location', placeholder: 'Event location' },
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: ['Low', 'Medium', 'High'],
    },
  ],
  flight: [
    {
      key: 'title',
      label: 'Flight (route) *',
      required: true,
      placeholder: 'Ex: SFO → JFK',
    },
    { key: 'date', label: 'Date *', required: true, type: 'date' },
    { key: 'time', label: 'Departure time *', required: true, type: 'time' },
    { key: 'airline', label: 'Airline', placeholder: 'Airline name' },
    { key: 'flightNumber', label: 'Flight number', placeholder: 'e.g. UA123' },
    {
      key: 'notes',
      label: 'Notes',
      type: 'textarea',
      placeholder: 'Gate, terminal, confirmation',
    },
  ],
  meeting: [
    {
      key: 'title',
      label: 'Meeting Title *',
      required: true,
      placeholder: 'Enter meeting title',
    },
    {
      key: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Meeting agenda',
    },
    { key: 'date', label: 'Date *', required: true, type: 'date' },
    { key: 'time', label: 'Time *', required: true, type: 'time' },
    {
      key: 'location',
      label: 'Location',
      placeholder: 'Where the meeting happens (Zoom link, room)',
    },
  ],
  reminder: [
    {
      key: 'title',
      label: 'Reminder *',
      required: true,
      placeholder: 'What to remember',
    },
    { key: 'date', label: 'Date *', required: true, type: 'date' },
    { key: 'time', label: 'Time', required: true, type: 'time' },
    {
      key: 'notes',
      label: 'Notes',
      type: 'textarea',
      placeholder: 'Extra details',
    },
  ],
}

export default function EventModal({
  kind,
  open,
  initial = null,
  onOpenChange,
  onSubmit,
  fieldsForKind,
}: Props) {
  // merge default map with optional override
  const fieldMap = useMemo(
    () => ({ ...defaultFieldMap, ...(fieldsForKind ?? {}) }),
    [fieldsForKind],
  )

  const fields = fieldMap[kind]

  // local form state
  const [form, setForm] = useState<Record<string, any>>({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    airline: '',
    flightNumber: '',
    notes: '',
    priority: 'Medium',
  })

  // date picker range / date handling (we use single date)
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(
    undefined,
  )
  const [datePopoverOpen, setDatePopoverOpen] = useState(false)
  const [displayMonth, setDisplayMonth] = useState<Date>(new Date())

  useEffect(() => {
    // load initial values when modal opens or initial changes
    if (initial && open) {
      setForm((s) => ({
        ...s,
        title: initial.title ?? s.title,
        description: initial.description ?? s.description,
        date: initial.date ?? s.date,
        time: initial.time ?? s.time,
        location: initial.location ?? s.location,
        airline: initial.airline ?? s.airline,
        flightNumber: initial.flightNumber ?? s.flightNumber,
        notes: initial.notes ?? s.notes,
        priority: initial.priority ?? s.priority,
      }))

      if (initial.date) {
        const d = new Date(initial.date)
        setSelectedRange({ from: d, to: d })
        setDisplayMonth(d)
      }
    } else if (!open) {
      // reset when closing
      setSelectedRange(undefined)
      setForm((s) => ({
        ...s,
        title: '',
        description: '',
        date: '',
        time: '',
        location: '',
        airline: '',
        flightNumber: '',
        notes: '',
        priority: 'Medium',
      }))
    }
  }, [initial, open])

  // submit handler
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const payload: EventPayload = {
      kind,
      title: form.title,
      description: form.description,
      date: form.date,
      time: form.time,
      location: form.location,
      airline: form.airline,
      flightNumber: form.flightNumber,
      notes: form.notes,
      priority: form.priority,
    }
    await onSubmit(payload)
    onOpenChange(false)
  }

  // helper to render field by key
  const renderField = (cfg: FieldConfig) => {
    const value = form[cfg.key]
    switch (cfg.type) {
      case 'textarea':
        return (
          <div key={cfg.key}>
            <Label className="mb-1">{cfg.label}</Label>
            <Textarea
              value={value ?? ''}
              onChange={(e) => setForm({ ...form, [cfg.key]: e.target.value })}
              placeholder={cfg.placeholder}
              rows={3}
            />
          </div>
        )
      case 'select':
        return (
          <div key={cfg.key}>
            <Label className="mb-1">{cfg.label}</Label>
            <select
              className="w-full border px-2 py-1 rounded"
              value={value}
              onChange={(e) => setForm({ ...form, [cfg.key]: e.target.value })}
            >
              {(cfg.options ?? []).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        )
      case 'date':
        return (
          <div key={cfg.key}>
            <Label className="mb-1">{cfg.label}</Label>
            <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between font-normal"
                >
                  {form.date
                    ? dayjs(form.date).format('MM/DD/YYYY')
                    : 'Select date'}
                  <ChevronDownIcon />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto overflow-hidden p-0"
                align="start"
              >
                <Calendar
                  mode="single"
                  selected={
                    selectedRange?.from ??
                    (form.date ? new Date(form.date) : undefined)
                  }
                  month={displayMonth}
                  onMonthChange={setDisplayMonth}
                  onSelect={(d) => {
                    const date = d as Date | undefined
                    if (!date) return
                    setForm({ ...form, date: date.toISOString().split('T')[0] })
                    setSelectedRange({ from: date, to: date })
                    setDatePopoverOpen(false)
                  }}
                  classNames={{ today: 'bg-gray-100 text-gray-800 rounded-md' }}
                />
              </PopoverContent>
            </Popover>
          </div>
        )
      case 'time':
        return (
          <div key={cfg.key}>
            <Label className="mb-1">{cfg.label}</Label>
            <Input
              type="time"
              value={value ?? ''}
              onChange={(e) => setForm({ ...form, [cfg.key]: e.target.value })}
            />
          </div>
        )
      default:
        // text
        return (
          <div key={cfg.key}>
            <Label className="mb-1">{cfg.label}</Label>
            <Input
              type="text"
              value={value ?? ''}
              onChange={(e) => setForm({ ...form, [cfg.key]: e.target.value })}
              placeholder={cfg.placeholder}
            />
          </div>
        )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 flex items-center justify-center z-50">
        <div className="p-6 rounded w-full max-w-md mx-auto border">
          <DialogTitle className="text-lg font-bold mb-4 text-left">
            Add{' '}
            {kind === 'flight'
              ? 'Flight'
              : kind === 'meeting'
                ? 'Meeting'
                : kind === 'reminder'
                  ? 'Reminder'
                  : 'Event'}
          </DialogTitle>

          {/* example reference image (your screenshot) */}
          <div className="mb-4">
            <img
              src="/mnt/data/a4861e82-90e6-4eea-b657-fb59577f0b92.png"
              alt="form example"
              className="w-full object-contain rounded"
            />
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            {fields.map((f) => renderField(f))}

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
                Add {kind === 'flight' ? 'flight' : 'event'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
