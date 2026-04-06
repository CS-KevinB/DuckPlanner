/**
 * account-settings.tsx - account settings
 */
import { Card, CardContent } from '@/components/ui/card'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useFormContext } from 'react-hook-form'

const foodTypes = [
  'Asian',
  'Mexican',
  'Italian',
  'American',
  'Mediterranean',
  'Indian',
  'French',
  'Vegetarian',
  'Vegan',
]
const activityTypes = [
  'Outdoor',
  'Cultural',
  'Adventure',
  'Relaxation',
  'Shopping',
  'Nightlife',
  'History',
]
const roomTypes = [
  'Non-smoking',
  'Accessible',
  'King bed',
  'Queen bed',
  'Twin beds',
]

const transportationTypes = ['Flight', 'Train', 'Bus', 'Car', 'Walk']

// BudgetPrefs - budget preferences
interface BudgetPrefs {
  value: string
  label: string
}
const budgetTypes: BudgetPrefs[] = [
  { value: '1', label: 'Budget ($)' },
  { value: '2', label: 'Mid-Range ($$)' },
  { value: '3', label: 'Luxury ($$$)' },
  { value: '4', label: 'Ultra-Luxury ($$$$)' },
]

// TravelPreferences - travel preferences
export function TravelPreferences({ edit }: { edit: boolean }) {
  const { control } = useFormContext()
  return (
    <Card className="flex flex-col justify-center w-full">
      <CardContent>
        <div className="flex flex-col gap-4 w-full">
          <div className="flex flex-col">
            <h2 className="font-semibold">Travel Preferences</h2>
            <p>Set your preferences for personalized recommendations.</p>
          </div>
          <FormField
            control={control}
            name="preferences.transportation"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Preferred Transportation</FormLabel>
                <FormControl>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={!edit}
                  >
                    <SelectTrigger className="w-full bg-muted">
                      <SelectValue placeholder="Select preferred transportation" />
                    </SelectTrigger>
                    <SelectContent>
                      {transportationTypes.map((type) => (
                        <SelectItem key={type} value={type.toLowerCase()}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="preferences.budget"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Budget Range</FormLabel>
                <FormControl>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={!edit}
                  >
                    <SelectTrigger className="w-full bg-muted">
                      <SelectValue placeholder="Select preferred budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
          />
          <Separator className="w-[90%] my-2" />
          <FormField
            control={control}
            name="preferences.foods"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Preferred Food Types</FormLabel>
                <FormControl>
                  <ToggleGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    type="multiple"
                    variant="outline"
                    className="flex flex-wrap"
                    spacing={2}
                    size="sm"
                  >
                    {foodTypes.map((type) => (
                      <ToggleGroupItem
                        key={type}
                        disabled={!edit}
                        value={type.toLowerCase()}
                        className="data-[state=on]:bg-primary data-[state=on]:text-white transition-colors duration-200 cursor-pointer"
                      >
                        {type}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="preferences.activities"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Preferred Activity Types</FormLabel>
                <FormControl>
                  <ToggleGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    type="multiple"
                    variant="outline"
                    className="flex flex-wrap"
                    spacing={2}
                    size="sm"
                  >
                    {activityTypes.map((type) => (
                      <ToggleGroupItem
                        key={type}
                        disabled={!edit}
                        value={type.toLowerCase()}
                        className="data-[state=on]:bg-primary data-[state=on]:text-white transition-colors duration-200 cursor-pointer"
                      >
                        {type}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="preferences.rooms"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Preferred Room Types</FormLabel>
                <FormControl>
                  <ToggleGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    type="multiple"
                    variant="outline"
                    className="flex flex-wrap"
                    spacing={2}
                    size="sm"
                  >
                    {roomTypes.map((type) => (
                      <ToggleGroupItem
                        key={type}
                        disabled={!edit}
                        value={type.toLowerCase()}
                        className="data-[state=on]:bg-primary data-[state=on]:text-white transition-colors duration-200 cursor-pointer"
                      >
                        {type}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  )
}
