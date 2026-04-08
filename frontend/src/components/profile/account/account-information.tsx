/**
 * account-information.tsx - account information component
 */
import { User } from '@/lib/types'
import { Card, CardContent } from '../../ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/avatar'
import { Button } from '../../ui/button'
import { Camera } from 'lucide-react'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import { useFormContext } from 'react-hook-form'
import { Input } from '../../ui/input'
import { PutBlobResult } from '@vercel/blob'

// AccountInformation - account information component
export function AccountInformation({
  user,
  edit,
  imageBlob,
}: {
  user: User
  edit: boolean
  imageBlob?: PutBlobResult | null
}) {
  const { control } = useFormContext()
  return (
    <Card className="flex flex-col justify-center">
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col">
            <h2 className="font-semibold">Account Information</h2>
            <p>Your personal details and contact information.</p>
          </div>
          <div className="flex items-center gap-2">
            <Avatar className="h-15 w-15">
              <AvatarImage src={imageBlob?.url ?? ''} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            {edit && (
              <FormField
                control={control}
                name="user.imageFile"
                render={({ field: { value: _unused, ...field } }) => (
                  <FormItem>
                    <FormControl>
                      <div className="relative">
                        <label
                          className="flex justify-center items-center cursor-pointer border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 py-2 text-sm font-medium transition-all duration-200 h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5"
                          htmlFor="user.imageFile"
                        >
                          <Camera className="w-4 h-4" />
                          Change Photo
                          <Input
                            type="file"
                            id="user.imageFile"
                            placeholder="Enter text..."
                            className="hidden"
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.files && e.target.files[0],
                              )
                            }
                          />
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
          <FormField
            control={control}
            name="user.name"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!edit}
                    className="w-auto bg-muted"
                    placeholder="Your name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="user.lastName"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!edit}
                    className="w-auto bg-muted"
                    placeholder=""
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="user.email"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled
                    className="w-auto bg-muted"
                    placeholder="you@example.com"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="user.phoneNumber"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!edit}
                    className="w-auto bg-muted"
                    placeholder=""
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  )
}
