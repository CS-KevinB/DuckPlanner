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
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { createAIPlan } from '@/lib/api/aiPlan'
import { Sparkles } from 'lucide-react'

export default function AIPlanner({ userId }: { userId: string }) {
  const form = useForm({ defaultValues: { userText: '' } })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function onSubmit(values: any) {
    try {
      setLoading(true)
      const r = await createAIPlan(userId, values.userText)

      const tripId = r?.trip?.id
      if (tripId) {
        toast.success('Plan generated — opening trip')
        navigate({ to: '/planner/$tripId', params: { tripId } })
      } else {
        toast.error('No trip returned from API')
      }
    } catch (err: any) {
      console.error('AI plan error', err)
      toast.error(err?.message || 'Failed to generate plan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader className="flex items-center gap-2">
        <Sparkles className="w-10 h-6 text-current" aria-hidden />
        <CardTitle>AI Trip Generator</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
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
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
