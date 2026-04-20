/**
 * trips-view.tsx - trips view component
 */
import { useState } from 'react'
import { useSession } from '@/lib/auth-client'
import TripCard, { Trip as TripType } from './trip-card'
import TripForm from './trip-form'
import { useQuery } from '@tanstack/react-query'
import AIPlanner from './ai-planner'
import { Button } from '../ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../ui/sheet'
import { Sparkles } from 'lucide-react'

// TripsView - trips view component
export default function TripsView({ userId }: { userId: string }) {
  const { data } = useSession()
  const user = data?.user
  const [plannerOpen, setPlannerOpen] = useState(false)

  const { data: trips } = useQuery({
    queryKey: ['trips', user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/trips/attendees/${userId}`)
      if (!res.ok) {
        throw new Error('Failed to fetch user preferences')
      }
      return res.json()
    },
  })

  if (!user) return null

  return (
    <div className="flex w-full justify-between items-center">
      <div className="flex flex-col w-full gap-6 justify-center">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="flex flex-col w-full">
            <h1 className="text-xl font-semibold">My Trips</h1>
            <p className="">Plan and manage your travel adventures.</p>
          </div>
          <TripForm userId={userId} />
        </div>

        <div>
          {!trips || trips.length === 0 ? (
            <p className="text-(--gray)">No trips planned yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((t: TripType) => (
                <TripCard key={t.id} userId={userId} trip={t} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Sheet open={plannerOpen} onOpenChange={setPlannerOpen}>
        <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
          <span className="hidden md:inline-flex rounded-full border bg-background/95 px-3.5 py-1 text-s font-medium text-foreground shadow-sm backdrop-blur">
            AI
          </span>
          <SheetTrigger asChild>
            <Button
              type="button"
              className="h-14 w-14 rounded-full shadow-lg"
              aria-label="Open AI trip planner"
              title="Open AI trip planner"
            >
              <Sparkles className="h-6 w-6" aria-hidden />
            </Button>
          </SheetTrigger>
        </div>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>AI Trip Planner</SheetTitle>
            <SheetDescription>
              Generate a full trip itinerary from a short prompt.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-4">
            <AIPlanner
              userId={userId}
              onPlanCreated={() => setPlannerOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
