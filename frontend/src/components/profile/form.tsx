/**
 * account.tsx - account page
 */
import { Preferences, User } from '@/lib/types'
import { useState } from 'react'
import { ProfileHeader } from './header'
import { AccountInformation } from './account/account-information'
import { Form } from '../ui/form'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EditPassword } from './account/edit-password'
import { TravelPreferences } from './preferences/travel-preferences'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { UserPreferences } from '@/lib/types'
import { authClient } from '@/lib/auth-client'
import { PutBlobResult } from '@vercel/blob'

// zod form validation schema
const schema = z.object({
  user: z.object({
    name: z.string(),
    email: z.string().email(),
    lastName: z.string().optional(),
    phoneNumber: z.string().optional(),
    image: z.string().optional(),
    imageFile: z
      .instanceof(File)
      .optional()
      .refine((file) => (file ? file.size / (1024 * 1024) <= 4.5 : true), {
        message: 'Image size must be less than 4.5MB',
      }),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
  }),
  preferences: z.object({
    transportation: z.string().optional(),
    budget: z.string().optional(),
    foods: z.array(z.string()).optional(),
    activities: z.array(z.string()).optional(),
    rooms: z.array(z.string()).optional(),
  }),
})

// updatePreferences - update preferences
async function updatePreferences({
  userId,
  preferences,
}: {
  userId: string
  preferences: Preferences
}) {
  const response = await fetch(`/api/user-preferences/${userId}`, {
    body: JSON.stringify({ preferences }),
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

// updatePassword - update password
async function updatePassword({
  currentPass,
  newPass,
}: {
  currentPass: string
  newPass: string
}) {
  await authClient.changePassword({
    currentPassword: currentPass,
    newPassword: newPass,
    revokeOtherSessions: true,
    fetchOptions: {
      onSuccess: () => {
        toast.success('Password updated successfully')
      },
      onError: () => {
        toast.error('Failed to update password')
      },
    },
  })
}

// updateUserImage - update user image
async function updateUserImage({
  userId,
  image,
}: {
  userId: string
  image: File
}) {
  const form = new FormData()
  form.append('image', image)
  const response = await fetch(`/api/users/${userId}/image`, {
    body: form,
    method: 'POST',
  })
}

// updateUserName - update user name
async function updateUserName({ name }: { name: string }) {
  await authClient.updateUser({
    name: name,
  })
}

// updateUserPhoneNumber - update user phone number
async function updateUserPhoneNumber({
  userId,
  phoneNumber,
}: {
  userId: string
  phoneNumber: string
}) {
  const response = await fetch(`/api/users/${userId}/phonenumber`, {
    body: JSON.stringify({ phoneNumber }),
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

// updateUserLastName - update user last name
async function updateUserLastName({
  userId,
  lastName,
}: {
  userId: string
  lastName: string
}) {
  const response = await fetch(`/api/users/${userId}/lastname`, {
    body: JSON.stringify({ lastName }),
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

// ProfileForm - profile form
export function ProfileForm({ user }: { user: User }) {
  const [blob, setBlob] = useState<PutBlobResult | null>(null)

  const queryClient = useQueryClient()
  const userId = user.id
  const [prefs, setPrefs] = useState<UserPreferences[]>([
    {
      userId: userId,
      user: user,
      type: '',
      value: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ])

  // useQuery GETTER
  const { data: preferences } = useQuery({
    queryKey: ['user-preferences', userId],
    queryFn: async () => {
      const response = await fetch(`/api/user-preferences/${userId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch user preferences')
      }
      setPrefs(await response.json())
      return response.json()
    },
  })

  const { data: dbImage } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/image`)
      if (!response.ok) {
        throw new Error('Failed to fetch user')
      }
      const newBlob = (await response.json()) as PutBlobResult
      setBlob(newBlob)
      return response.json()
    },
  })

  const { data: lastName } = useQuery({
    queryKey: ['user', userId, 'lastName'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/lastname`)
      if (!response.ok) {
        throw new Error('Failed to fetch user')
      }
      return response.json()
    },
  })

  const { data: phoneNumber } = useQuery({
    queryKey: ['user', userId, 'phoneNumber'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/phonenumber`)
      if (!response.ok) {
        throw new Error('Failed to fetch user')
      }
      return response.json()
    },
  })

  // useMutation SETTER
  const { mutate: changeImage } = useMutation({
    mutationFn: updateUserImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', userId] })
      toast.success('Image updated successfully')
    },
    onError: (error) => {
      toast.error(`Failed to update image: ${error}`)
      console.error(error)
    },
  })

  const { mutate: changeName } = useMutation({
    mutationFn: updateUserName,
    onSuccess: () => {
      toast.success('Name updated successfully')
    },
    onError: (error) => {
      toast.error('Failed to update name')
      console.error(error)
    },
  })

  const { mutate: updatePrefs } = useMutation({
    mutationFn: updatePreferences,
    onSuccess: () => {
      toast.success('Preferences updated successfully')
      queryClient.invalidateQueries({ queryKey: ['user-preferences', userId] })
    },
    onError: (error) => {
      toast.error('Failed to update preferences')
      console.error(error)
    },
  })

  const { mutate: changePassword } = useMutation({
    mutationFn: updatePassword,
  })

  const { mutate: updatePhoneNumber } = useMutation({
    mutationFn: updateUserPhoneNumber,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['user', userId, 'phoneNumber'],
      })
      toast.success('Phone number updated successfully')
    },
    onError: (error) => {
      toast.error('Failed to update phone number')
      console.error(error)
    },
  })

  const { mutate: updateLastName } = useMutation({
    mutationFn: updateUserLastName,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', userId, 'lastName'] })
      toast.success('Last name updated successfully')
    },
    onError: (error) => {
      toast.error('Failed to update last name')
      console.error(error)
    },
  })

  const transportation = prefs.find(
    (pref) => pref.type === 'transportation',
  )?.value
  const budget = prefs.find((pref) => pref.type === 'budget')?.value
  const foods = prefs
    .filter((pref) => pref.type === 'food')
    .map((pref) => pref.value)
  const activities = prefs
    .filter((pref) => pref.type === 'activity')
    .map((pref) => pref.value)
  const rooms = prefs
    .filter((pref) => pref.type === 'room')
    .map((pref) => pref.value)
  const [edit, setEdit] = useState<boolean>(false)

  const form = useForm({
    resolver: zodResolver(schema),
    values: {
      user: {
        name: user.name,
        lastName: lastName?.lastName ?? '',
        phoneNumber: phoneNumber?.phoneNumber ?? '',
        email: user.email,
        image: blob?.url || '',
      },
      preferences: {
        transportation: transportation,
        budget: budget,
        foods: foods,
        activities: activities,
        rooms: rooms,
      },
    },
  })
  // onSubmit - handle form submission
  async function onSubmit(data: z.infer<typeof schema>) {
    const dirtyFields = form.formState.dirtyFields
    setEdit(false)
    try {
      if (dirtyFields.user?.name && data.user.name) {
        changeName({ name: data.user.name })
      }
      if (data.user.imageFile) {
        changeImage({ userId: userId, image: data.user.imageFile })
      }
      if (
        dirtyFields.user?.newPassword &&
        data.user.currentPassword &&
        data.user.newPassword
      ) {
        changePassword({
          currentPass: data.user.currentPassword,
          newPass: data.user.newPassword,
        })
      }
      if (dirtyFields.user?.phoneNumber) {
        updatePhoneNumber({
          userId: userId,
          phoneNumber: data.user.phoneNumber ?? '',
        })
      }
      if (dirtyFields.user && dirtyFields.user.lastName) {
        updateLastName({ userId: userId, lastName: data.user.lastName ?? '' })
      }
      if (dirtyFields.user?.newPassword && !data.user?.currentPassword) {
        data.user.newPassword = ''
        toast.error('Current password is required')
      }
      if (
        dirtyFields.preferences &&
        (data.preferences.activities ||
          data.preferences.budget ||
          data.preferences.foods ||
          data.preferences.rooms ||
          data.preferences.transportation)
      ) {
        updatePrefs({ userId: userId, preferences: data.preferences })
      }
      form.reset()
    } catch (error) {
      console.error(error)
      toast.error('Failed to update preferences')
    }
  }

  return (
    <div className="flex flex-col w-full gap-6 mx-auto">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col w-full gap-6"
        >
          <ProfileHeader edit={edit} setEdit={setEdit} />
          <AccountInformation user={user} edit={edit} imageBlob={blob} />
          <EditPassword edit={edit} />
          <TravelPreferences edit={edit} />
          {/* <DeleteUser /> */}
        </form>
      </Form>
    </div>
  )
}
