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

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
})
export function SignUp() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
    },
  })
  async function onSubmit(data: z.infer<typeof schema>) {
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
        <Button type="submit" className="cursor-pointer">
          Submit
        </Button>
      </form>
    </Form>
  )
}
function zodResolver(
  schema: z.ZodObject<
    { email: z.ZodString; password: z.ZodString; name: z.ZodString },
    'strip',
    z.ZodTypeAny,
    { email: string; password: string; name: string },
    { email: string; password: string; name: string }
  >,
):
  | import('react-hook-form').Resolver<
      { email: string; password: string; name: string },
      any,
      { email: string; password: string; name: string }
    >
  | undefined {
  throw new Error('Function not implemented.')
}
