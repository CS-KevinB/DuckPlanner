/**
 * authenticated.tsx - authenticated route
 */
import { AppSidebar } from '@/components/sidebar/sidebar'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/_authenticated')({
  component: RouteComponent,
  beforeLoad: ({ context, location }) => {
    if (!context.auth.session && !context.auth.isLoading) {
      throw redirect({
        to: '/',
        search: {
          redirect: location.href,
        },
      })
    }
  },
})

// RouteComponent - route component
function RouteComponent() {
  return (
    <>
      <SidebarProvider>
        <AppSidebar />
        <SidebarTrigger className="fixed top-4 left-4 z-50 md:hidden" />
        <Outlet />
      </SidebarProvider>
    </>
  )
}
