/**
 * __root.tsx - root route
 */
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import { AuthContextProps } from '@/lib/types'
import { Toaster } from 'sonner'

// MyRouterContext - router context
interface MyRouterContext {
  auth: AuthContextProps
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: RootComponent,
})

// RootComponent - root component
function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster />
      <TanStackDevtools
        config={{
          position: 'bottom-left',
        }}
        plugins={[
          {
            name: 'Tanstack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
          {
            name: 'Tanstack Query',
            render: <ReactQueryDevtoolsPanel />,
          },
        ]}
      />
    </>
  )
}
