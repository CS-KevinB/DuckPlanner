import { Link } from '@tanstack/react-router'
import { UserRound } from 'lucide-react'

export function Profile({userId} : {userId: string}) {
  return (
    <Link to="/$userId/profile" params={{ userId }} rel="noreferrer" className="w-full">
      <div className="flex gap-2 text-primary-foreground items-center px-2">
        <UserRound className="h-4 w-4" />
        <span className="font-semibold">Profile</span>
      </div>
    </Link>
  )
}
