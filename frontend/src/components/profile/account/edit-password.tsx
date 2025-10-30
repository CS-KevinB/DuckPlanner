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

export function EditPassword({
  edit,
  setNewPassword,
}: {
  edit: boolean
  setNewPassword: (password: string) => void
}) {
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
            <FormLabel className="pb-2">New Password</FormLabel>
            <Input
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={!edit}
              className="bg-muted"
              placeholder="Enter new password"
            />
          </div>
          <FormField
            control={control}
            name="user.password"
            render={({ field }) => (
              <FormItem className="w-auto">
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!edit}
                    className="w-auto bg-muted"
                    placeholder="Confirm your password"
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
