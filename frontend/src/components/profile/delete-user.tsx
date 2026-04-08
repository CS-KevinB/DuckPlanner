/**
 * delete-user.tsx - delete user
 */
import { authClient } from '@/lib/auth-client'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '../ui/button'
import { useNavigate } from '@tanstack/react-router'

// DeleteUser - delete user
export function DeleteUser() {
  const navigate = useNavigate()
  async function deleteUser() {
    await authClient.deleteUser({
      fetchOptions: {
        onSuccess: () => {
          navigate({ to: '/' })
        },
      },
    })
  }
  const { mutate } = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success('User deleted successfully')
    },
    onError: (error) => {
      toast.error('Failed to delete user')
      console.error(error)
    },
  })
  return (
    <Button variant="destructive" onClick={() => mutate()}>
      Delete Account
    </Button>
  )
}
