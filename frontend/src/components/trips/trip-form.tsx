/**
 * trip-form.tsx - trip form component
 */
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import type { DateRange } from 'react-day-picker'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Camera, ChevronDownIcon, Plus, SquarePen } from 'lucide-react'
import type { Trip } from './trip-card'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'
import { Tag, TagInput } from 'emblor'
import { toast } from 'sonner'
import { useMutation, useQuery } from '@tanstack/react-query'
import { User } from '@/lib/types'
import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getDateString } from '@/lib/utils'

// DataSchema - trip data schema
interface DataSchema {
  name: string
  startDate: string
  endDate: string
  attendees: string[]
  notes: string
  destination?: string
  image?: string | undefined
  imageFile?: File | undefined
}

// updateTrip - update a trip
async function updateTrip({
  tripId,
  userId,
  data,
}: {
  tripId: string
  userId: string
  data: DataSchema
}) {
  const res = await fetch(`/api/trips/${tripId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, userId }),
  })
  if (!res.ok) throw new Error('Failed to update trip')
  return res.json()
}

// createTrip - create a trip
async function createTrip({
  userId,
  data,
}: {
  userId: string
  data: DataSchema
}) {
  const res = await fetch(`/api/trips`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, userId }),
  })
  return res.json()
}

// postTripImage - post a trip image
async function postTripImage({
  tripId,
  image,
}: {
  tripId: string
  image: File
}) {
  const form = new FormData()
  form.append('image', image)
  await fetch(`/api/trips/${tripId}/image`, { body: form, method: 'POST' })
}

// TripForm - trip form component
export default function TripForm({
  initial,
  userId,
  attendees,
}: {
  initial?: Trip
  userId: string
  attendees?: User[]
}) {
  const queryClient = useQueryClient()
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await fetch('/api/users')
      if (!response.ok) throw new Error('Failed to fetch users')
      return response.json()
    },
  })

  const formSchema = z.object({
    name: z.string().min(1, { message: 'Trip name is required' }),
    startDate: z.string().min(1, { message: 'Date range is required' }),
    endDate: z.string().min(1),
    destination: z.string().optional(),
    attendees: z
      .array(z.string())
      .refine(
        (arr) =>
          arr.length > 0 &&
          arr.forEach((email) =>
            users.find((user: User) => user.email === email.trim()),
          )
            ? false
            : true,
        { message: 'One or more emails do not correspond to a valid user' },
      ),
    notes: z.string(),
    image: z.string().optional(),
    imageFile: z
      .instanceof(File)
      .optional()
      .refine((file) => (file ? file.size / (1024 * 1024) <= 4.5 : true), {
        message: 'Image size must be less than 4.5MB',
      }),
  })

  const [open, setOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: initial?.startDate ? new Date(initial.startDate) : new Date(),
    to: initial?.endDate ? new Date(initial.endDate) : new Date(),
  })
  const [tags, setTags] = useState<Tag[]>([])
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null)

  const handleCreate = useMutation({
    mutationFn: createTrip,
    onSuccess: (createdTrip) => {
      queryClient.invalidateQueries({ queryKey: ['trips', userId] })
      queryClient.invalidateQueries({
        queryKey: ['trip-attendees', createdTrip.id],
      })
      toast.success(`Created trip successfully`)
    },
    onError: (error) => {
      toast.error('Failed to create trip')
      console.error(error)
    },
  })

  const { mutate: updateImage } = useMutation({
    mutationFn: postTripImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips', userId] })
      toast.success('Image updated successfully')
    },
    onError: (error) => {
      toast.error('Failed to update image')
      console.error(error)
    },
  })

  const handleEdit = useMutation({
    mutationFn: updateTrip,
    onSuccess: (editedTrip) => {
      queryClient.invalidateQueries({ queryKey: ['trips', userId] })
      toast.success(`Updated trip ${editedTrip.name} successfully`)
    },
    onError: (error) => {
      toast.error('Failed to update trip')
      console.error(error)
    },
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      startDate: '',
      endDate: '',
      destination: '',
      attendees: [],
      notes: '',
      imageFile: undefined,
    },
    values: {
      name: initial?.name ?? '',
      startDate: initial?.startDate ?? '',
      endDate: initial?.endDate ?? '',
      destination: (initial as any)?.destination ?? '',
      attendees: attendees?.map((a) => a.email) ?? [],
      notes: initial?.notes ?? '',
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof formSchema>) {
    const validEmails = new Set(users?.map((u: User) => u.email) ?? [])

    const cleanedAttendees = tags.map((tag) => tag.text.trim())

    const invalidEmails = cleanedAttendees.filter(
      (email) => !validEmails.has(email),
    )

    if (invalidEmails.length > 0) {
      toast.error(`Invalid emails: ${invalidEmails.join(', ')}`)
      return
    }

    data.attendees = cleanedAttendees

    if (initial) {
      const editedTrip = await handleEdit.mutateAsync({
        tripId: initial.id,
        userId,
        data,
      })

      if (data.imageFile) {
        updateImage({ tripId: editedTrip.id, image: data.imageFile })
      }
    } else {
      const createdTrip = await handleCreate.mutateAsync({ userId, data })

      if (data.imageFile) {
        updateImage({ tripId: createdTrip.id, image: data.imageFile })
      }
    }

    setOpen(false)
    form.reset()
  }

  useEffect(() => {
    if (attendees) {
      setTags(attendees.map((a) => ({ text: a.email, id: a.id })))
    }
  }, [attendees])

  const handleClose = () => {
    form.reset()
    setTags(attendees?.map((a) => ({ text: a.email, id: a.id })) ?? [])
    setDateRange({
      from: initial?.startDate ? new Date(initial.startDate) : new Date(),
      to: initial?.endDate ? new Date(initial.endDate) : new Date(),
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) handleClose()
        setOpen(isOpen)
      }}
    >
      <DialogTrigger asChild>
        {initial ? (
          initial.image ? (
            <button
              data-testid="edit-trip-trigger"
              type="button"
              className="group relative w-full"
            >
              <img
                src={initial.image}
                alt={initial.name}
                className="max-h-40 w-full object-cover group-hover:blur-2xl transition-all duration-300 cursor-pointer"
              />
              <SquarePen className="hidden h-5 w-5 text-white cursor-pointer group-hover:block absolute top-1/2 left-1/2" />
            </button>
          ) : (
            <Button
              type="button"
              data-testid="edit-trip-trigger"
              variant="outline"
              className="w-full h-40 cursor-pointer flex items-center justify-center rounded-t-md border-dashed border-gray-200 text-gray-500"
            >
              <div className="flex flex-col items-center gap-2">
                <Camera className="size-6" />
                <span className="text-sm">Add image</span>
              </div>
            </Button>
          )
        ) : (
          <Button
            data-testid="create-trip-button"
            type="button"
            className="ml-auto whitespace-nowrap shrink-0 inline-flex items-center gap-2"
          >
            <span className="flex items-center gap-1">
              <Plus className="size-4" /> Create New Trip
            </span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="p-0 flex items-center justify-center w-full">
        <div className="p-6 rounded w-full max-w-md max-h-[90%] mx-auto">
          <DialogTitle className="text-lg font-bold mb-4 text-left">
            {initial ? 'Edit Trip' : 'Create New Trip'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Create a new trip or edit trip details.
          </DialogDescription>
          <Form {...form}>
            <form
              className="space-y-3 w-full"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              {/* Trip Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block mb-1">
                      Trip Name <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        className="w-full border px-2 py-1 rounded"
                        data-testid="trip-name-input"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Dates */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="dates" className="mb-1 block">
                      Dates <span className="text-red-500">*</span>
                    </Label>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger
                        data-testid="trip-daterange-trigger"
                        asChild
                      >
                        <Button
                          variant="outline"
                          id="dates"
                          data-testid="trip-date-picker"
                          className="hover:bg-input hover:text-current w-full justify-between font-normal"
                        >
                          {dateRange?.from && dateRange?.to
                            ? `${getDateString(dateRange.from.toISOString())} — ${getDateString(dateRange.to.toISOString())}`
                            : 'Select dates'}
                          <ChevronDownIcon />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto overflow-hidden p-0"
                        align="start"
                      >
                        <FormControl>
                          <Calendar
                            mode="range"
                            selected={dateRange ?? undefined}
                            classNames={{
                              today: 'bg-gray-100 text-gray-800 rounded-md',
                            }}
                            data-testid="trip-daterange-picker"
                            captionLayout="dropdown"
                            onSelect={(value) => {
                              form.setValue(
                                'startDate',
                                value?.from
                                  ? value.from.toISOString().split('T')[0]
                                  : new Date().toISOString().split('T')[0],
                              )
                              form.setValue(
                                'endDate',
                                value?.to
                                  ? value.to.toISOString().split('T')[0]
                                  : new Date().toISOString().split('T')[0],
                              )
                              setDateRange(value)
                            }}
                          />
                        </FormControl>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Attendees */}
              <FormField
                control={form.control}
                name="attendees"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div>
                        <FormLabel className="block mb-1">Attendees</FormLabel>
                        <TagInput
                          tags={tags}
                          setTags={(newTags) => setTags(newTags)}
                          placeholder="Add an email"
                          styleClasses={{
                            inlineTagsContainer:
                              'border-input rounded-md bg-background shadow-xs transition-[color,box-shadow] focus-within:border-ring outline-none focus-within:ring-[3px] focus-within:ring-ring/50 p-1 gap-1',
                            input: 'w-full min-w-[80px] shadow-none px-2 h-7',
                            tag: {
                              body: 'h-7 relative hover:bg-primary hover:text-white bg-primary text-white border border-input rounded-md font-medium text-xs ps-2 pe-7',
                              closeButton:
                                'absolute cursor-pointer -inset-y-px text-white -end-px p-0 rounded-e-md flex size-7 transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] hover:text-white',
                            },
                          }}
                          activeTagIndex={activeTagIndex}
                          setActiveTagIndex={setActiveTagIndex}
                        />
                        <FormDescription>
                          Input attendees' emails
                        </FormDescription>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block mb-1">Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        data-testid="trip-notes-input"
                        className="w-full border px-2 py-1"
                        placeholder="Additional notes about your trip"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Photo */}
              <FormField
                control={form.control}
                name="imageFile"
                render={({ field: { value: _unused, ...field } }) => (
                  <FormItem>
                    <FormControl>
                      <div className="relative">
                        <label
                          data-testid="trip-image-label"
                          className="flex justify-center items-center cursor-pointer border bg-background shadow-xs hover:bg-input dark:bg-input/30 dark:border-input dark:hover:bg-input/50 py-2 text-sm font-medium transition-all duration-200 h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5"
                          htmlFor="user.imageFile"
                        >
                          <Camera className="w-4 h-4" />
                          Choose Photo
                          <Input
                            data-testid="trip-image-input"
                            type="file"
                            id="user.imageFile"
                            className="hidden"
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.files && e.target.files[0],
                              )
                            }
                          />
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2 mt-3">
                <Button
                  type="button"
                  className="px-4 bg-gray text-primary hover:bg-input hover:text-current py-2 border"
                  onClick={() => {
                    form.reset()
                    setTags(
                      attendees?.map((a) => ({ text: a.email, id: a.id })) ??
                        [],
                    )
                    setDateRange({
                      from: initial?.startDate
                        ? new Date(initial.startDate)
                        : new Date(),
                      to: initial?.endDate
                        ? new Date(initial.endDate)
                        : new Date(),
                    })
                    setOpen(false)
                  }}
                >
                  Cancel
                </Button>
                <Button
                  data-testid="trip-submit-button"
                  type="submit"
                  className="px-4 py-2 text-white"
                >
                  {initial ? 'Update Trip' : 'Create Trip'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
