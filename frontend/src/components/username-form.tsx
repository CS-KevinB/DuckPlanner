import { useForm } from 'react-hook-form'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

const schema = z.object({
  name: z.string().min(1),
})

export function UsernameForm() {
  const queryClient = useQueryClient()
  const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
    defaultValues: {
      name: '',
    },
  })

  async function addUser(data: z.infer<typeof schema>) {
    const response = await fetch(`/api/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...data }),
    })

    let payload: any = null
    try {
      payload = await response.json()
    } catch (e) {
    }

    if (!response.ok) {
      throw new Error(payload?.error || 'Failed to add user')
    }
    return payload
  }

  const mutation = useMutation({
    mutationFn: addUser,
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['users'] })
      toast.success('User added successfully')
      form.reset()
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to add user')
    },
  })

  async function onSubmit(data: z.infer<typeof schema>) {
    mutation.mutate(data)
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-3"
      >
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormDescription>
                Input your desired username below.
              </FormDescription>
              <FormControl>
                <Input
                  type="text"
                  {...field}
                  className="text-black"
                  placeholder="Your username..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="cursor-pointer">
          Submit
        </Button>
      </form>
    </Form>
  )
}
