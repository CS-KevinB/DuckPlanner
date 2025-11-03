import { Button } from '../ui/button'

export function ProfileHeader({
  edit,
  setEdit,
}: {
  edit: boolean
  setEdit: (edit: boolean) => void
}) {
  return (
    <div className="flex w-full justify-between items-center">
      <div className="flex flex-col justify-center">
        <h1 className="text-xl font-semibold">Profile Settings</h1>
        <p className="">
          Manage your account settings and personal preferences.
        </p>
      </div>
      {edit ? (
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            type="button"
            onClick={() => setEdit(false)}
          >
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </div>
      ) : (
        <Button type="button" onClick={() => setEdit(true)}>
          Edit Profile
        </Button>
      )}
    </div>
  )
}
