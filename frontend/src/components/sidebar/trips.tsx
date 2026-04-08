/**
 * trips.tsx - trips link
 */
import { Link } from '@tanstack/react-router'
import { Calendar } from 'lucide-react'

// Trips - trips link
export function Trips() {
  return (
    <Link to="/trips" rel="noreferrer" className="w-full">
      <div className="flex gap-2 text-primary-foreground items-center px-2">
        <Calendar className="h-4 w-4" />
        <span className="font-semibold">Trips</span>
      </div>
    </Link>
  )
}
