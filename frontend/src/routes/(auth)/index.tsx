/**
 * index.tsx - marketing website landing page
 */
import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '@/components/landing-page/navbar'
import { Splash } from '@/components/landing-page/hero/splash'
import { Features } from '@/components/landing-page/hero/features'
import { Footer } from '@/components/landing-page/footer'
import { GetStarted } from '@/components/landing-page/get-started'

export const Route = createFileRoute('/(auth)/')({
  component: App,
})

// App - app component
function App() {
  return (
    <div className="h-screen overflow-hidden flex flex-col text-center w-full">
      <Navbar />
      <div className="flex-1 flex flex-col overflow-y-auto scroll-smooth">
        <Splash />
        <Features />
        <GetStarted />
        <Footer />
      </div>
      <div className="fixed -bottom-12 left-0 w-full h-32 z-30 bg-radial-[at_50%_75%] from-cyan-500/50 blur-2xl to-transparent pointer-events-none" />
    </div>
  )
}
