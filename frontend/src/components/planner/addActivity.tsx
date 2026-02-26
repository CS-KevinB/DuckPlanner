import * as React from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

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
  onAdd: (activity: Activity) => void
  editingActivity?: Activity | null
  onUpdate?: (activity: Activity) => void
}

export function AddActivityDialog({
  open,
  onOpenChange,
  defaultDate,
  tripId,
  onAdd,
  editingActivity,
  onUpdate,
}: AddActivityDialogProps) {
  const isEditing = !!editingActivity

  const [name, setName] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [startTime, setStartTime] = React.useState<Date | null>(defaultDate)
  const [endTime, setEndTime] = React.useState<Date | null>(null)
  const [notes, setNotes] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!open) return

    if (isEditing && editingActivity) {
      setName(editingActivity.name)
      setLocation(editingActivity.location ?? '')
      setStartTime(
        editingActivity.startTime
          ? new Date(editingActivity.startTime)
          : defaultDate,
      )
      setEndTime(
        editingActivity.endTime ? new Date(editingActivity.endTime) : null,
      )
      setNotes(editingActivity.notes ?? '')
    } else {
      setName('')
      setLocation('')
      setStartTime(defaultDate)
      setEndTime(null)
      setNotes('')
    }
  }, [open, isEditing, editingActivity, defaultDate])

  const formatDateTimeButton = (value: Date | null) => {
    if (!value) return 'Select date & time'
    return format(value, 'Pp')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !startTime) return

    setSaving(true)
    try {
      const startTimeIso = startTime.toISOString()
      const endTimeIso = endTime ? endTime.toISOString() : null
      const locationValue = location.trim() || null

      if (isEditing && editingActivity && onUpdate) {
        // PUT /api/activities/:id
        const res = await fetch(`/api/activities/${editingActivity.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tripId: editingActivity.tripId,
            name: name.trim(),
            location: locationValue,
            startTime: startTimeIso,
            endTime: endTimeIso,
            notes: notes.trim() || null,
          }),
        })

        if (!res.ok) {
          console.error('Failed to update activity', await res.text())
        } else {
          const updated: Activity = await res.json()
          onUpdate(updated)
        }
      } else {
        // POST /api/activities
        const res = await fetch('/api/activities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tripId,
            name: name.trim(),
            location: locationValue,
            startTime: startTimeIso,
            endTime: endTimeIso,
            notes: notes.trim() || null,
          }),
        })

        if (!res.ok) {
          console.error('Failed to create activity', await res.text())
          return
        }

        const created: Activity = await res.json()
        onAdd(created)
      }

      onOpenChange(false)
    } finally {
      setSaving(false)
    }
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
          <DialogTitle>
            {isEditing ? 'Edit Activity' : 'Add Activity'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            {/* Activity Name */}
            <div className="space-y-2">
              <Label>Activity Name</Label>
              <Input
                placeholder="e.g., Museum Tour, Hiking, Dinner"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Location (optional)</Label>
              <Input
                placeholder="e.g., Mumbai, India"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            {/* Start Time */}
            <div className="space-y-2">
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
                    {formatDateTimeButton(startTime)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startTime ?? defaultDate}
                    onSelect={(date) => {
                      if (!date) return
                      setStartTime((prev) => updateDateWithTime(prev, date))
                    }}
                    initialFocus
                  />
                  <div className="flex items-center gap-2 p-3 border-t">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={startTime ? format(startTime, 'HH:mm') : ''}
                      onChange={(e) =>
                        setStartTime((prev) =>
                          updateTimeOnDate(prev, e.target.value, defaultDate),
                        )
                      }
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* End Time */}
            <div className="space-y-2">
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
                    {formatDateTimeButton(endTime)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endTime ?? startTime ?? defaultDate}
                    onSelect={(date) => {
                      if (!date) return
                      setEndTime((prev) => updateDateWithTime(prev, date))
                    }}
                    initialFocus
                  />
                  <div className="flex items-center gap-2 p-3 border-t">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={endTime ? format(endTime, 'HH:mm') : ''}
                      onChange={(e) =>
                        setEndTime((prev) =>
                          updateTimeOnDate(
                            prev,
                            e.target.value,
                            startTime ?? defaultDate,
                          ),
                        )
                      }
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                placeholder="Add any additional details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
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
                  : 'Add activity'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
