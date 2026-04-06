/**
 * eventPlan.tsx - event plan
 */
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// EditActivityPlan - edit activity plan
export function EditActivityPlan() {
  return (
    <Card className="w-full max-w-[100%]">
      <CardHeader>
        <CardTitle className="text-left">Add Flight</CardTitle>
      </CardHeader>
      <CardContent>
        <form>
          <div className="grid grid-cols-2 gap-6">
            <div className="grid gap-2">
              <Label htmlFor="departure-time">Departure Time</Label>
              <Input id="departure-time" type="datetime-local" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="arrival-time">Arrival Time</Label>
              <Input id="arrival-time" type="datetime-local" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="flight-number">Flight Number</Label>
              <Input id="flight-number" type="text" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="seat-number">Seat Number</Label>
              <Input id="seat-number" type="text" required />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button type="submit" className="w-full">
          Login
        </Button>
        <Button variant="outline" className="w-full">
          Login with Google
        </Button>
      </CardFooter>
    </Card>
  )
}
