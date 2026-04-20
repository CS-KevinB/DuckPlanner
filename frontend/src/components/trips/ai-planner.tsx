/**
 * aiPlanner.tsx - AI planner component
 */
'use client'

import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from '@/components/ui/form'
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
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { createAIPlan } from '@/lib/api/aiPlan'
import { ChevronDownIcon, Loader2, Sparkles } from 'lucide-react'
import { getDateString } from '@/lib/utils'

type LoadingStage = 'idle' | 'sending' | 'processing' | 'finalizing'

const LOADING_STAGE_LABELS: Record<LoadingStage, string> = {
  idle: '',
  sending: 'Sending your request…',
  processing: 'Waiting for AI and saving trip details…',
  finalizing: 'Finalizing and opening your trip…',
}

// toLocalYMD - convert a date to a local string in YYYY-MM-DD format
function toLocalYMD(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// AIPlanner - AI planner component
export default function AIPlanner({
  userId,
  onPlanCreated,
}: {
  userId: string
  onPlanCreated?: () => void
}) {
  const form = useForm({
    defaultValues: { userText: '', startDate: '', endDate: '' },
  })
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('idle')
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const navigate = useNavigate()

  // onSubmit - handle form submission
  async function onSubmit(values: any) {
    try {
      if (!values.startDate || !values.endDate) {
        toast.error('Please select a date range')
        return
      }

      setLoading(true)
      setLoadingStage('sending')
      setLoadingStage('processing')
      const r = await createAIPlan(
        userId,
        values.userText,
        values.startDate,
        values.endDate,
      )

      const tripId = r?.trip?.id
      if (tripId) {
        setLoadingStage('finalizing')
        if (r?.meta?.retried) {
          toast.info(
            `We had trouble on the first attempt and retried ${r.meta.retryCount} time${r.meta.retryCount > 1 ? 's' : ''} to finish your plan.`,
          )
        }
        toast.success('Plan generated — opening trip')
        onPlanCreated?.()
        navigate({ to: '/planner/$tripId', params: { tripId } })
      } else {
        toast.error('No trip returned from API')
      }
    } catch (err: any) {
      console.error('AI plan error', err)
      toast.error(err?.message || 'Failed to generate plan')
    } finally {
      setLoading(false)
      setLoadingStage('idle')
    }
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader className="flex items-center gap-2">
        <Sparkles className="w-10 h-6 text-current" aria-hidden />
        <CardTitle>Trip Generator</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            {/* Date range picker from ShadCN */}
            <FormField
              control={form.control}
              name="startDate"
              render={() => (
                <FormItem>
                  <Label htmlFor="dates" className="mb-1 block">
                    Dates <span className="text-red-500">*</span>
                  </Label>
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        id="dates"
                        className="hover:bg-input hover:text-current  w-full justify-between font-normal"
                      >
                        {dateRange?.from && dateRange?.to
                          ? `${getDateString(`${toLocalYMD(dateRange.from)}T00:00:00.000Z`)} — ${getDateString(`${toLocalYMD(dateRange.to)}T00:00:00.000Z`)}`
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
                          captionLayout="dropdown"
                          onSelect={(value) => {
                            form.setValue(
                              'startDate',
                              value?.from
                                ? toLocalYMD(value.from)
                                : toLocalYMD(new Date()),
                            )
                            form.setValue(
                              'endDate',
                              value?.to
                                ? toLocalYMD(value.to)
                                : toLocalYMD(new Date()),
                            )
                            setDateRange(value)
                          }}
                        />
                      </FormControl>
                    </PopoverContent>
                  </Popover>
                  <FormDescription className="text-muted-foreground/60">
                    Note that longer trips may take more time to generate.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="userText"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Describe your trip</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="e.g., 3-day NYC trip with museums and a Broadway show"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-end">
              <Button type="submit" disabled={loading} variant="default">
                {loading ? 'Generating…' : 'Generate Plan'}
              </Button>
            </div>

            {loading && (
              <div className="space-y-2" aria-live="polite" aria-busy="true">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{LOADING_STAGE_LABELS[loadingStage]}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
                </div>
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
