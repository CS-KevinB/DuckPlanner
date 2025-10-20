import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/$userId/planner')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(app)/$userId/planner"!</div>
}
