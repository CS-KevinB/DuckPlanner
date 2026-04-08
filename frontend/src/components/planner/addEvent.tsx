/**
 * addEvent.tsx - add event dropdown
 */
'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Plus } from 'lucide-react'

interface Props {
  onSelect: (
    type: 'event' | 'flight' | 'hotel' | 'activity' | 'rental' | 'rideshare',
  ) => void
}

// AddEventDropdown - add event dropdown
export function AddEventDropdown({ onSelect }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline" data-testid="add-event-trigger">
          <Plus className="w-4 h-4 mr-2" /> Add Event
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onSelect('flight')}>
          Flight
        </DropdownMenuItem>
        <DropdownMenuItem
          data-testid="add-hotel-menu-item"
          onClick={() => onSelect('hotel')}
        >
          Hotel
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSelect('activity')}>
          Activity
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSelect('rental')}>
          Rental Car
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSelect('rideshare')}>
          Rideshare
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
