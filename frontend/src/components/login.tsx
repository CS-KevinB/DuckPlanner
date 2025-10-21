import { authClient } from '@/lib/auth-client'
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
import { Button } from './ui/button'
import { Input } from './ui/input'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})
export function Login() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
  })
  async function onSubmit(data: z.infer<typeof schema>) {
    const { email, password } = data
    await authClient.signIn.email({
      email,
      password,
      callbackURL: '/(app)/trips',
      /**
       * remember the user session after the browser is closed.
       * @default true
       */
      rememberMe: false,
    })
  }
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
