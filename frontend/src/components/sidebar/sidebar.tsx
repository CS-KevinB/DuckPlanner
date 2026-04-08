/**
 * sidebar.tsx - sidebar component
 */
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '../ui/sidebar'
import { LogOut } from '../sidebar/log-out'
import { Profile } from '../sidebar/profile'
import { Trips } from '../sidebar/trips'
import { Separator } from '../ui/separator'

interface AppSidebarProps {
  route?: string
  child: React.ReactNode
}

const items: AppSidebarProps[] = [
  {
    route: '/trips/$userId',
    child: <Trips />,
  },
  {
    route: '/$userId',
    child: <Profile />,
  },
]

// AppSidebar - sidebar component
export function AppSidebar() {
  const { toggleSidebar } = useSidebar()
  return (
    <Sidebar side="left">
      <SidebarHeader>
        <span className="flex items-center font-semibold text-primary-foreground px-2 text-xl">
          <img
            src={'/public/blue-duck.png'}
            alt="Duck Planner Logo"
            className="w-5 h-5 inline-block mr-2"
          />
          Duck Planner
        </span>
        <Separator className="bg-sidebar-accent" />
      </SidebarHeader>
      <SidebarContent>
        {/* Mobile */}
        <SidebarMenu className="md:hidden block">
          {items.map(({ child, route }) => (
            <SidebarMenuItem
              key={route}
              className="mx-2"
              onClick={toggleSidebar}
            >
              <SidebarMenuButton className="text-primary-foreground transition-all duration-200">
                {child}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        {/* Desktop */}
        <SidebarMenu className="hidden md:block">
          {items.map(({ child, route }) => (
            <SidebarMenuItem key={route} className="mx-2">
              <SidebarMenuButton asChild>
                <SidebarMenuButton className="text-primary-foreground transition-all duration-200">
                  {child}
                </SidebarMenuButton>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <LogOut />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </SidebarFooter>
    </Sidebar>
  )
}
