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
import { Planner } from '../sidebar/planner'
import { Profile } from '../sidebar/profile'
import { Trips } from '../sidebar/trips'
import { Separator } from '../ui/separator'

const userId = '123'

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
    route: '/planner/userId',
    child: <Planner />,
  },
  {
    route: '/$userId',
    child: <Profile />,
  },
]

export function AppSidebar() {
  const { toggleSidebar } = useSidebar()
  return (
    <Sidebar side="left">
      <SidebarHeader>
        <span className="font-semibold text-primary-foreground items-center px-2 text-xl">
          Journey Planner
        </span>
        <Separator className="bg-border/40" />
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
              <SidebarMenuButton className="text-primary-foreground transition-all duration-200">
                <LogOut />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </SidebarFooter>
    </Sidebar>
  )
}
