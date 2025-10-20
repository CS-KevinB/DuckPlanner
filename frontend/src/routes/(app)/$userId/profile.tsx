import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/$userId/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(app)/$userId/profile"!</div>
}
