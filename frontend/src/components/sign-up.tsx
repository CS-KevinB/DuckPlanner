/**
 * sign-up.tsx - sign up page
 */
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
import { useEffect, useState } from 'react'
import { DEFAULT_HERO_IMAGE, fetchUnsplashHeroImage } from '@/lib/api/unsplash'

const schema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(1),
})

// SignUp - sign up page
export function SignUp() {
  const navigate = useNavigate()
  const [heroImage, setHeroImage] = useState(DEFAULT_HERO_IMAGE)

  useEffect(() => {
    let cancelled = false

    fetchUnsplashHeroImage('travel planning map journey')
      .then((url) => {
        if (!cancelled) {
          setHeroImage(url)
        }
      })
      .catch((error) => {
        console.error('Failed to load Unsplash hero image:', error)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // addUser - add user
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
    },
  })

  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof schema>) {
    mutate(data)
  }

  return (
    <div className="min-h-screen flex w-full flex-col lg:flex-row">
      {/* Left Side - Hero Section */}
      <div
        className="relative h-56 overflow-hidden lg:flex lg:flex-1 lg:h-screen"
        style={{ backgroundColor: '#06394B' }}
      >
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Travel planning background"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative z-10 flex h-full flex-col justify-center px-6 text-white lg:px-12">
          <div className="max-w-md text-left">
            <h1 className="mb-3 text-2xl lg:mb-6 lg:text-4xl">
              Welcome to Duck Planner
            </h1>
            <p className="mb-4 text-sm text-white/90 lg:mb-8 lg:text-xl">
              Plan your perfect trips with our comprehensive travel planning
              platform. Organize flights, hotels, activities, and create
              unforgettable memories.
            </p>
            <div className="hidden space-y-4 lg:block">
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
      <div className="flex flex-1 items-center justify-center bg-background lg:h-screen">
        <div className="w-full max-w-md p-8">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden lg:text-left">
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
