/**
 * other.tsx - other route
 */
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/other')({
  component: RouteComponent,
})

// RouteComponent - route component
function RouteComponent() {
  return <div>Hello From Carson merge conflict</div>
}
