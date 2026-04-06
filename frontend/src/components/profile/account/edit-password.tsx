/**
 * edit-password.tsx - edit password
 */
import { useFormContext } from 'react-hook-form'
import { Card, CardContent } from '../../ui/card'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import { Input } from '../../ui/input'

// EditPassword - edit password
export function EditPassword({ edit }: { edit: boolean }) {
  const { control } = useFormContext()
  return (
    <Card className="flex flex-col justify-center">
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col">
            <h2 className="font-semibold">Password</h2>
            <p>Update your password (minimum 8 characters).</p>
          </div>
          <div>
            <FormField
              control={control}
              name="user.currentPassword"
              render={({ field }) => (
                <FormItem className="w-auto">
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={!edit}
                      className="w-auto bg-muted"
                      placeholder="Enter current password"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={control}
            name="user.newPassword"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>New Password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!edit}
                    className="w-auto bg-muted"
                    placeholder="Enter desired password"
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
