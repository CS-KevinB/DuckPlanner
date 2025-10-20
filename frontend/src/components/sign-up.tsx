import { authClient } from '@/lib/auth-client' //import the auth client
import z from 'zod'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
})
export function SignUp() {
  async function addUser(data: z.infer<typeof schema>) {
    ;async (data: z.infer<typeof schema>) => {
      const { email, password, name } = data
      await authClient.signUp.email(
        {
          email, // user email address
          password, // user password -> min 8 characters by default
          name, // user display name
          callbackURL: '/(app)/$userId/trips', // A URL to redirect to after the user verifies their email (optional)
        },
        {
          onRequest: (ctx) => {
            //show loading
          },
          onSuccess: (ctx) => {
            '/(app)/$userId/trips'
          },
          onError: (ctx) => {
            // display the error message
            alert(ctx.error.message)
          },
        },
      )
    }
  }

  const { mutate } = useMutation({
    mutationFn: addUser,
    onSuccess: () => {
      toast.success('User created successfully')
    },
    onError: (error) => {
      toast.error('Failed to create user')
      console.error(error)
    },
  })
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      name: 'aaa',
    },
  })
  async function onSubmit(data: z.infer<typeof schema>) {
    console.log(data)
    mutate({ ...data })
  }
  console.log(form.formState.errors)
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-3"
      >
        <FormField
          name="email"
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
        <FormField
          name="password"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormDescription>
                Input your desired username below.
              </FormDescription>
              <FormControl>
                <Input
                  type="password"
                  {...field}
                  className="text-black"
                  placeholder="Your email..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          onClick={() => console.log('HELLOOOOO')}
          className="cursor-pointer"
        >
          SubmitMe
        </Button>
      </form>
    </Form>
  )
}
