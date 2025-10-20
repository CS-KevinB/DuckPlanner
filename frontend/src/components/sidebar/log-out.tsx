import { Link } from '@tanstack/react-router'

export function LogOut() {
  return (
    <Link to="/" rel="noreferrer" className="text-primary-foreground w-full">
      <div className="flex gap-2 text-primary-foreground items-center px-2">
        <span className="font-semibold">Log Out</span>
      </div>
    </Link>
  )
}
