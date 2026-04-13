import { Link } from '@tanstack/react-router'
import { Button } from '../ui/button'
import { Drawer, DrawerContent, DrawerTrigger } from '../ui/drawer'
import { Menu } from 'lucide-react'
import { Separator } from '../ui/separator'
import { useState } from 'react'

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  return (
    <div className="sticky top-0 z-30 flex flex-col items-center justify-center bg-primary p-3 text-white text-[calc(10px+2vmin)]">
      <div className="flex flex-row justify-between items-center w-full">
        <Link to="/" hash="#hero" className="flex flex-row gap-1 items-center">
          <img src="blue-duck.png" alt="Blue Duck Logo" className="w-6 h-6" />
          <span className="text-base font-medium">Duck Planner</span>
        </Link>
        <div className="hidden md:flex flex-row gap-3 items-center">
          <Link
            to="/"
            hash="features"
            className="flex flex-col group items-center text-base font-medium"
          >
            <Button>Features</Button>
            <div className="w-0 h-0.5 group-hover:w-full transition-all duration-400 bg-white" />
          </Link>
          <Link
            to="/about"
            className="flex flex-col group items-center text-base font-medium"
          >
            <Button>About</Button>
            <div className="w-0 h-0.5 group-hover:w-full transition-all duration-400 bg-white" />
          </Link>
          <a
            href="https://github.com/SCCapstone/rubber-duck-debuggers"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center group"
          >
            <Button>
              <img
                src="github.svg"
                alt="GitHub Logo"
                className="invert w-5 h-5"
              />
            </Button>
            <div className="w-0 h-0.5 group-hover:w-full transition-all duration-400 bg-white" />
          </a>
        </div>
        <div className="hidden md:flex flex-row gap-4 items-center">
          <Link to="/login" className="flex flex-col items-center group">
            <Button>Login</Button>
            <div className="w-0 h-0.5 group-hover:w-full transition-all duration-400 bg-white" />
          </Link>
          <Link to="/sign-up">
            <Button variant="outline">Sign Up</Button>
          </Link>
        </div>

        <div className="flex md:hidden">
          <Drawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            direction="right"
          >
            <DrawerTrigger>
              <Button>
                <Menu className="w-5 h-5" />
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <div className="w-full h-full my-12 px-2 flex flex-col items-center justify-between gap-2">
                <div className="flex h-full justify-center items-center flex-col gap-2">
                  <Link
                    to="/"
                    hash="features"
                    className="text-base font-medium"
                  >
                    <Button
                      variant="ghost"
                      onClick={() => setDrawerOpen(false)}
                    >
                      Features
                    </Button>
                  </Link>
                  <Link className="text-base font-medium" to="/about">
                    <Button
                      variant="ghost"
                      onClick={() => setDrawerOpen(false)}
                    >
                      About
                    </Button>
                  </Link>
                </div>
                <div className="flex w-full items-center flex-col gap-4">
                  <Separator />
                  <div className="grid grid-cols-1 gap-2 w-[80%] justify-center items-center">
                    <Link to="/login" className="w-full">
                      <Button
                        className="w-full"
                        variant="secondary"
                        onClick={() => setDrawerOpen(false)}
                      >
                        Login
                      </Button>
                    </Link>

                    <Link to="/sign-up" className="w-full">
                      <Button
                        className="w-full"
                        onClick={() => setDrawerOpen(false)}
                      >
                        Sign Up
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </div>
  )
}
