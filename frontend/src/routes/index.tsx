import { createFileRoute } from '@tanstack/react-router'
import { UsernameForm } from '@/components/username-form'
import { UserList } from '@/components/user-list'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <div className="text-center w-full">
      <header className="min-h-screen flex flex-col items-center justify-center bg-background text-white text-[calc(10px+2vmin)]">
        <UsernameForm />
        <UserList/>
      </header>
    </div>
  )
}