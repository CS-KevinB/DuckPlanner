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

export function AccountInformation({
  user,
  edit,
}: {
  user: User
  edit: boolean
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
              <AvatarImage src={user.image ?? ''} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            {edit && (
              <Button variant="outline" type="button" size="sm">
                <div className="flex items-center gap-1">
                  <Camera className="w-4 h-4" />
                  Change Photo
                </div>
              </Button>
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
            name="user.email"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!edit}
                    className="w-auto bg-muted"
                    placeholder="you@example.com"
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
