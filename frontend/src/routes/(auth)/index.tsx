/**
 * index.tsx - auth index route
 */
import { createFileRoute } from '@tanstack/react-router'
import { SignUp } from '@/components/sign-up'
import { Login } from '@/components/login'

export const Route = createFileRoute('/(auth)/')({
  component: App,
})

// App - app component
function App() {
  return (
    <div className="text-center w-full">
      <header className="min-h-screen flex flex-col items-center justify-center bg-background text-white text-[calc(10px+2vmin)]">
        <Login />
      </header>
    </div>
  )
}
