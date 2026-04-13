import { Separator } from '../ui/separator'
import { Link } from '@tanstack/react-router'

export function Footer() {
  return (
    <footer className="flex flex-col items-center justify-center w-full h-full pt-24 gap-8 mb-4 px-12">
      <Separator />
      <div className="flex flex-col sm:flex-row sm:px-48 justify-between w-full gap-8 sm:gap-0">
        <div className="flex sm:flex-col gap-2 justify-between h-full w-full">
          <div className="flex w-full gap-1 items-start">
            <img
              src="blue-duck.png"
              alt="Duck Planner Logo"
              className="w-6 h-6"
            />
            <span className="text-base font-medium">Duck Planner</span>
          </div>
          <div className="flex w-full gap-1 items-start">
            <a
              href="https://github.com/SCCapstone/rubber-duck-debuggers"
              target="_blank"
              rel="noopener noreferrer"
              className="text-base font-medium flex items-center gap-1"
            >
              <img src="github.svg" alt="GitHub Logo" className="w-5 h-5" />
              Github
            </a>
          </div>
        </div>
        <div className="flex text-center flex-col gap-2 w-full">
          <span className="text-base font-bold text-primary">SITE LINKS</span>
          <Link to="/" hash="#hero">
            Home
          </Link>
          <Link to="/" hash="features">
            Features
          </Link>
          <Link to="/about">About</Link>
        </div>
        <div className="flex flex-col gap-2 w-full"></div>
      </div>
      <p className="text-sm text-muted-foreground/60">
        Copyright © 2026 Duck Planner
      </p>
    </footer>
  )
}
