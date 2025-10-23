import { SignUp } from '@/components/sign-up'
import { UserList } from '@/components/user-list'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(auth)/sign-up')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="text-center w-full">
      <header className="min-h-screen flex flex-col items-center justify-center bg-background text-white text-[calc(10px+2vmin)]">
        <SignUp />
        SIGN UP
        <UserList />
      </header>
    </div>
  )
}
