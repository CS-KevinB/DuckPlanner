import { Preferences, User, UserPatch } from '@/lib/types'
import { useState } from 'react'
import { ProfileHeader } from './header'
import { AccountInformation } from './account/account-information'
import { Form } from '../ui/form'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EditPassword } from './account/edit-password'
import { TravelPreferences } from './preferences/travel-preferences'

export function ProfileForm({ user }: { user: User }) {
  const [edit, setEdit] = useState<boolean>(false)
  const [newPassword, setNewPassword] = useState<string>('')
  const schema = z.object({
    user: z.object({
      name: z.string(),
      email: z.string().email(),
      image: z.string().optional(),
      password: z
        .string()
        .min(8)
        .optional()
        .refine(
          (val) => {
            if (!val) {
              return true
            }
            if (val === newPassword) {
              return true
            }
            return false
          },
          {
            message: `Password does not match ${newPassword}`,
          },
        ),
    }),
    preferences: z.object({
      transportation: z.string().optional(),
      budget: z.string().optional(),
      foods: z.array(z.string()).optional(),
      activities: z.array(z.string()).optional(),
      rooms: z.array(z.string()).optional(),
    }),
  })

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      user: {
        name: user.name,
        email: user.email,
        image: user.image || '',
      },
      preferences: {},
    },
  })

  console.log(form.formState.errors)
  async function onSubmit(data: z.infer<typeof schema>) {
    const { user, preferences } = data
    console.log(user, preferences)
    setEdit(false)
    await updateUser(user)
    await updatePreferences(preferences)
  }

  async function updateUser(user: UserPatch) {}

  async function updatePreferences(preferences: Preferences) {}

  return (
    <div className="flex flex-col w-full gap-6 mx-auto">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col w-full gap-6"
        >
          <ProfileHeader edit={edit} setEdit={setEdit} />
          <AccountInformation user={user} edit={edit} />
          <EditPassword edit={edit} setNewPassword={setNewPassword} />
          <TravelPreferences edit={edit} />
          {/* <DeleteUser /> */}
        </form>
      </Form>
    </div>
  )
}
