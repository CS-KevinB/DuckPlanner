/**
 * trips-view.tsx - trips view component
 */
import { useSession } from '@/lib/auth-client'
import TripCard, { Trip as TripType } from './trip-card'
import TripForm from './trip-form'
import { useQuery } from '@tanstack/react-query'
import { ScrollArea } from '../ui/scroll-area'
import AIPlanner from './ai-planner'

// TripsView - trips view component
export default function TripsView({ userId }: { userId: string }) {
  const { data } = useSession()
  const user = data?.user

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

        <div className="flex w-full justify-center items-center">
          <AIPlanner userId={userId} />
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
    </div>
  )
}
