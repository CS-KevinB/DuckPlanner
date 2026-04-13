/* login.tsx - login page */
import { createFileRoute } from '@tanstack/react-router'
import { Login as LoginComponent } from '@/components/login'

export const Route = createFileRoute('/(auth)/login')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="text-center w-full">
      <header className="min-h-screen flex flex-col items-center justify-center bg-background text-white text-[calc(10px+2vmin)]">
        <LoginComponent />
      </header>
    </div>
  )
}
