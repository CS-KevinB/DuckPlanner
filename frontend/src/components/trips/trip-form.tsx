import { useState } from 'react'
import {
  Dialog,
  DialogContent,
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
import { Camera, ChevronDownIcon, Pencil, Plus } from 'lucide-react'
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

const formSchema = z.object({
  name: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  attendees: z.array(z.string()),
  notes: z.string(),
  imageFile: z.string(z.instanceof(File)).optional(),
})

export default function TripForm({ initial }: { initial?: Trip }) {
  const [open, setOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  })
  const [tags, setTags] = useState<Tag[]>([])
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      startDate: '',
      endDate: '',
      attendees: [],
      notes: '',
      imageFile: undefined,
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    tags.forEach((tag) => {
      data.attendees.push(tag.text)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button className="px-4 py-2 bg-(--dark-blue) text-(--white) rounded whitespace-nowrap shrink-0 inline-flex items-center gap-2">
          {initial ? (
            <span className="flex items-center gap-1">
              <Pencil className="size-4" /> Edit trip
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Plus className="size-4" />
              Create New Trip
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0 flex items-center justify-center w-full">
        <div className="p-6 rounded w-full max-w-md max-h-[90%] mx-auto">
          <DialogTitle className="text-lg font-bold mb-4 text-left">
            {initial ? 'Edit Trip' : 'Create New Trip'}
          </DialogTitle>
          <Form {...form}>
            <form
              className="space-y-3 w-full"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name={'name'}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div>
                        <FormLabel className="block mb-1">
                          Trip Name *
                        </FormLabel>
                        <Input
                          type="text"
                          className="w-full border px-2 py-1 rounded"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={'startDate'}
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="dates" className="mb-1 block">
                      Dates *
                    </Label>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          id="dates"
                          className="hover:bg-input hover:text-current w-full justify-between font-normal"
                        >
                          {dateRange && dateRange.from && dateRange.to
                            ? `${dateRange.from.toLocaleDateString()} — ${dateRange.to.toLocaleDateString()}`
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
                          selected={dateRange ?? undefined}
                          classNames={{
                            today: 'bg-gray-100 text-gray-800 rounded-md',
                          }}
                          captionLayout="dropdown"
                          onSelect={(value) => {
                            // value is a Range ({ from?, to? })
                            const v = value as DateRange | undefined
                            form.setValue(
                              'startDate',
                              v?.from
                                ? v.from.toISOString().split('T')[0]
                                : new Date().toISOString().split('T')[0],
                            )
                            form.setValue(
                              'endDate',
                              v?.to
                                ? v.to.toISOString().split('T')[0]
                                : new Date().toISOString().split('T')[0],
                            )
                            setDateRange(v)
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={'attendees'}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div>
                        <FormLabel className="block mb-1">Attendees</FormLabel>
                        <TagInput
                          tags={tags}
                          setTags={(newTags) => {
                            setTags(newTags)
                          }}
                          placeholder="Add a tag"
                          styleClasses={{
                            inlineTagsContainer:
                              'border-input rounded-md bg-background shadow-xs transition-[color,box-shadow] focus-within:border-ring outline-none focus-within:ring-[3px] focus-within:ring-ring/50 p-1 gap-1',
                            input: 'w-full min-w-[80px] shadow-none px-2 h-7',
                            tag: {
                              body: 'h-7 relative bg-background border border-input hover:bg-background rounded-md font-medium text-xs ps-2 pe-7',
                              closeButton:
                                'absolute -inset-y-px -end-px p-0 rounded-e-md flex size-7 transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] text-muted-foreground/80 hover:text-foreground',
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

              <FormField
                control={form.control}
                name={'notes'}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block mb-1">Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        className="w-full border px-2 py-1 rounded"
                        placeholder="Additional notes about your trip"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormField
                  control={form.control}
                  name="imageFile"
                  render={({ field: { value: _unused, ...field } }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative">
                          <label
                            className="flex justify-center items-center cursor-pointer border bg-background shadow-xs hover:bg-input dark:bg-input/30 dark:border-input dark:hover:bg-input/50 py-2 text-sm font-medium transition-all duration-200 h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5"
                            htmlFor="user.imageFile"
                          >
                            <Camera className="w-4 h-4" />
                            Choose Photo
                            <Input
                              type="file"
                              id="user.imageFile"
                              placeholder="Enter text..."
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
              </div>

              <div className="flex justify-end gap-2 mt-3">
                <Button
                  type="button"
                  className="px-4 py-2 border rounded"
                  onClick={() => setOpen(false)}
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
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
