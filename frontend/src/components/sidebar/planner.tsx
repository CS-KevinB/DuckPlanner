/**
 * planner.tsx - planner link
 */
import { Link } from '@tanstack/react-router'
import { MapPin } from 'lucide-react'

// Planner - planner link
export function Planner() {
  return (
    <Link to="/planner" rel="noreferrer" className="w-full">
      <div className="flex gap-2 text-primary-foreground items-center px-2">
        <MapPin className="h-4 w-4" />
        <span className="font-semibold">Planner</span>
      </div>
    </Link>
  )
}
