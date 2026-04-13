import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '@/components/landing-page/navbar'
import { Footer } from '@/components/landing-page/footer'
import { About } from '@/components/landing-page/about/about'
import { AboutHero } from '@/components/landing-page/about/hero'
import { GetStarted } from '@/components/landing-page/get-started'

export const Route = createFileRoute('/(auth)/about')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="h-screen overflow-hidden flex flex-col text-center w-full">
      <Navbar />
      <div className="flex-1 flex flex-col overflow-y-auto scroll-smooth">
        <AboutHero />
        <About />
        <GetStarted />
        <Footer />
      </div>
      <div className="fixed -bottom-12 left-0 w-full h-32 z-30 bg-radial-[at_50%_75%] from-cyan-500/50 blur-2xl to-transparent pointer-events-none" />
    </div>
  )
}
