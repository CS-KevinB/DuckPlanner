/**
 * account.tsx - account page
 */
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
import { useEffect, useState } from 'react'
import { DEFAULT_HERO_IMAGE, fetchUnsplashHeroImage } from '@/lib/api/unsplash'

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

// Login - login page
export function Login() {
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

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      lastName: '',
      phoneNumber: '',
    },
  })

  // onSubmit - handle form submission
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

      {/* Right Side - Sign in Form */}
      <div className="flex flex-1 items-center justify-center bg-background lg:h-screen">
        <div className="w-full max-w-md p-8">
          <div className="mb-8 text-center lg:hidden">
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
