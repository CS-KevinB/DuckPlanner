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
import { Input } from './ui/input'
import { Button } from './ui/button'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Calendar, MapPin, User } from 'lucide-react'
import { Link, useNavigate } from '@tanstack/react-router'

const schema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(1),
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

export function SignUp() {
  const navigate = useNavigate()
  async function addUser(data: z.infer<typeof schema>) {
    const { email, password, name } = data
    await authClient.signUp.email(
      {
        email,
        password,
        name,
      },

      {
        onSuccess: () => {
          navigate({ to: '/' })
        },
        onError: (ctx) => {
          throw ctx.error
        },
      },
    )
  }
  const { mutate } = useMutation({
    mutationFn: addUser,
    onSuccess: () => {
      toast.success('User created successfully')
    },
    onError: (error: any) => {
      toast.error(error?.message ?? 'Failed to create user')
      console.error(error)
    },
  })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
      lastName: '',
      phoneNumber: '',
    },
  })

  async function onSubmit(data: z.infer<typeof schema>) {
    mutate(data)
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

      {/* Right Side - Sign Up Form */}
      <div className="flex-1 flex items-center justify-center bg-background h-screen">
        <div className="w-full max-w-md p-8">
          <div className="mb-8 text-center flex flex-col items-center lg:hidden lg:text-left">
            <h2 className="text-2xl mb-2 font-semibold text-black">
              Create your account
            </h2>
            <p className="text-muted-foreground">
              Sign up to start planning trips your way.
            </p>
          </div>

          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl text-center">Sign Up</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Your name"
                            className="text-foreground"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    name="lastName"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last name (optional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder=""
                            className="text-foreground"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                    name="phoneNumber"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone number (optional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder=""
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
                    Create Account
                  </Button>
                </form>
              </Form>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">
                  Already have an account?{' '}
                </span>
                <Link to="/">
                  <Button
                    variant="ghost"
                    className="px-0 cursor-pointer hover:bg-background hover:text-current group"
                    type="button"
                  >
                    <span className="group-hover:underline underline-offset-2">
                      Sign in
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
