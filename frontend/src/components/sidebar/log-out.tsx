/**
 * log-out.tsx - log out button
 */
import { authClient } from '@/lib/auth-client'
import { useNavigate } from '@tanstack/react-router'
import { SidebarMenuButton } from '../ui/sidebar'

// LogOut - log out button
export function LogOut() {
  const navigate = useNavigate()
  async function handleLogOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          navigate({ to: '/' })
        },
      },
    })
  }
  return (
    <SidebarMenuButton
      onClick={() => handleLogOut()}
      data-testid="log-out-button"
      className="cursor-pointer text-primary-foreground transition-all duration-200"
    >
      <div className="flex justify-start text-left  p-0 gap-2 text-primary-foreground items-center px-2">
        <span className="font-semibold">Log Out</span>
      </div>
    </SidebarMenuButton>
  )
}
