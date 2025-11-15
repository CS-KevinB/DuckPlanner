import React, { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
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
    } else {
      setForm({
        name: '',
        startDate: '',
        endDate: '',
        attendees: '',
        notes: '',
        image: '',
      })
    }
  }, [initial, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      name: form.name,
      startDate: form.startDate,
      endDate: form.endDate,
      notes: form.notes || null,
      image: form.image || null,
      attendees: [],
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 flex items-center justify-center z-50">
        <ScrollArea>
          <div className="p-6 rounded w-full max-w-md max-h-[90%]">
            <DialogTitle className="text-lg font-bold mb-4">
              {initial ? 'Edit Trip' : 'Create New Trip'}
            </DialogTitle>
            <form className="space-y-3" onSubmit={handleSubmit}>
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

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1">Start Date *</label>
                  <Input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                    required
                    className="w-full border px-2 py-1 rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1">End Date *</label>
                  <Input
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, endDate: e.target.value })
                    }
                    required
                    className="w-full border px-2 py-1 rounded"
                  />
                </div>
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
                  className="px-4 py-2 bg-blue-600 text-white rounded"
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
