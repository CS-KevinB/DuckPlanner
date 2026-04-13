import { Link } from '@tanstack/react-router'
import { Button } from '../ui/button'

export function GetStarted() {
  return (
    <section
      id="get-started"
      className="flex flex-col items-center justify-center w-full pt-12 mb-12 px-12"
    >
      <div className="rounded-md bg-primary flex flex-col p-6 gap-4 max-w-md">
        <span className="text-xl font-bold text-white">
          Ready to get started?
        </span>
        <p className="leading-7 text-white/80">
          Sign up for a free account today to start planning your next
          adventure.
        </p>
        <div className="flex justify-around w-full gap-4">
          <Link to="/login" className="w-full">
            <Button
              variant="outline"
              className="w-full bg-white/30 border-primary text-white flex items-center"
            >
              Login
            </Button>
          </Link>
          <Link to="/sign-up" className="w-full">
            <Button variant="outline" className="w-full bg-white text-primary">
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
