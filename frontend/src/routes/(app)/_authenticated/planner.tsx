import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/_authenticated/planner')({
  component: RouteComponent,
  beforeLoad: ({ context, location }) => {
    if (!context.auth.session) {
      throw redirect({
        to: '/',
        search: {
          redirect: location.href,
        },
      })
    }
  },
})

function RouteComponent() {
  return <div>Hello "/(app)/$userId/planner"!</div>
}
