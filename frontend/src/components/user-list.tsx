/**
 * user-list.tsx - user list component
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

type User = {
  id: number
  name: string
}

// deleteUser - delete user
async function deleteUser({ userId }: { userId: number }) {
  const response = await fetch(`/api/users/${userId}`, {
    body: JSON.stringify({ userId }),
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

// UserList - user list component
export function UserList() {
  const queryClient = useQueryClient()
  // const { data: users } = useQuery<User[], Error>({
  //   queryKey: ['users'],
  //   queryFn: async () => {
  //     const response = await fetch('/api/users')
  //     if (!response.ok) {
  //       throw new Error('Failed to fetch users')
  //     }
  //     return response.json()
  //   },
  // })

  const mutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success('User deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error) => {
      toast.error('Failed to delete user')
      console.error(error)
    },
  })

  return (
    <div className="flex px-10 w-full flex-col mt-10 gap-3 justify-center">
      <div className="text-xl text-start text-black font-bold">
        Registered users:
      </div>
      <div className="grid grid-cols-6 justify-between text-black text-sm font-light gap-5">
        {/* {users &&
          users.map((user) => (
            <div
              className="hover:text-red-500 hover:underline cursor-pointer underline-offset-2 transition-all duration-300"
              key={user.id}
              onClick={() => {
                mutation.mutate({userId: user.id})
              }}
            >
              {user.name}
            </div>
          ))} */}
      </div>
    </div>
  )
}
