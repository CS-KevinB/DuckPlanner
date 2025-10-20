import { createFileRoute } from '@tanstack/react-router'
import { UserList } from '@/components/user-list'
import { SignUp } from '@/components/sign-up'

export const Route = createFileRoute('/(auth)/')({
  component: App,
})

function App() {
  return (
    <div className="text-center w-full">
      <header className="min-h-screen flex flex-col items-center justify-center bg-background text-white text-[calc(10px+2vmin)]">
        <SignUp />
        <UserList />
      </header>
    </div>
  )
}
