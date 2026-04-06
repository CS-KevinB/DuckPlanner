/**
 * utils.ts - utility functions
 */
import { clsx, type ClassValue } from 'clsx'
import { format } from 'date-fns'
import { twMerge } from 'tailwind-merge'

// cn - class name helper
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// sleep - sleep helper
export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// JS tries to be helpful by automatically converting dates from UTC to the browser's timezone
// which actually just returns the wrong date.This function ignores the timezone and returns
// the date as a string in the format MM/DD/YYYY
export function getDateString(date: string) {
  const dateArray = date.split('T')[0].split('-')
  return `${dateArray[1]}/${dateArray[2]}/${dateArray[0]}`
}

// formatDateTimeButton - format date time button
export const formatDateTimeButton = (value: Date | null) => {
  if (!value) return 'Select date & time'
  return format(value, 'Pp')
}

export const updateDateWithTime = (
  baseDate: Date | null,
  newDate: Date,
): Date => {
  if (!baseDate) return newDate
  const d = new Date(newDate)
  d.setHours(baseDate.getHours(), baseDate.getMinutes(), 0, 0)
  return d
}

export const updateTimeOnDate = (
  baseDate: Date | null,
  timeValue: string,
  fallback: Date,
): Date => {
  const [hStr, mStr] = timeValue.split(':')
  const h = Number(hStr ?? '0')
  const m = Number(mStr ?? '0')
  const d = new Date(baseDate ?? fallback)
  d.setHours(h, m, 0, 0)
  return d
}
