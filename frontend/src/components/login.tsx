import { authClient } from '@/lib/auth-client'
import z from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Calendar, MapPin, User } from 'lucide-react'
import { Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  lastName: z.string().optional(),
  phoneNumber: z
    .string()
    .regex(
      /^(\+?\d{1,3}-)?\d{3}-\d{3}-\d{4}$/,
      'Phone number must be in format 777-777-7777 or +1-777-777-7777',
    )
    .or(z.literal(''))
    .optional(),
})

export function Login() {
  const navigate = useNavigate()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      lastName: '',
      phoneNumber: '',
    },
  })

  async function onSubmit(data: z.infer<typeof schema>) {
    const { email, password } = data
    //await authClient.signIn.email({
    await authClient.signIn.email({
      email,
      password,
      /**
       * remember the user session after the browser is closed.
       * @default true
       */
      callbackURL: `${window.location.origin}/trips`,
      rememberMe: false,
      fetchOptions: {
        onSuccess: () => {
          navigate({ to: '/trips' })
        },
        onError: (ctx) => {
          toast.error(`Failed to sign in: ${ctx.error.message}`)
        },
      },
    })
  }
  return (
    <div className="min-h-screen flex w-full">
      {/* Left Side - Hero Section */}
      <div
        className="hidden lg:flex lg:flex-1 relative h-screen overflow-hidden"
        style={{ backgroundColor: '#06394B' }}
      >
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0cmF2ZWwlMjBwbGFubmluZyUyMG1hcCUyMGpvdXJuZXl8ZW58MXx8fHwxNzU4NzI3MTM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Travel planning background"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-12 text-white h-full">
          <div className="max-w-md text-left">
            <h1 className="text-4xl mb-6">Welcome to Duck Planner</h1>
            <p className="text-xl mb-8 text-white/90">
              Plan your perfect trips with our comprehensive travel planning
              platform. Organize flights, hotels, activities, and create
              unforgettable memories.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <span>Unified trip planning interface</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <span>Visual timeline and map integration</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <span>AI-powered trip suggestions</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Sign in Form */}
      <div className="flex-1 flex items-center justify-center bg-background h-screen">
        <div className="w-full max-w-md p-8">
          <div className="mb-8 text-center block lg:hidden">
            <h2 className="text-2xl mb-2 text-black font-semibold">
              Welcome to Duck Planner!
            </h2>
          </div>

          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl text-center">Login</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    name="email"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="you@example.com"
                            className="text-foreground"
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
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="password"
                            placeholder="Your password"
                            className="text-foreground"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Log in
                  </Button>
                </form>
              </Form>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">
                  Don't have an account?{' '}
                </span>
                <Link to="/sign-up">
                  <Button
                    variant="ghost"
                    className="px-0 cursor-pointer hover:bg-background hover:text-current group"
                    type="button"
                  >
                    <span className="group-hover:underline underline-offset-2">
                      Sign up
                    </span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
