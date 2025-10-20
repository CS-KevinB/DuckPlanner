import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/$userId/trips')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(app)/$userId/trips"!</div>
}
