/**
 * skeleton.tsx - skeleton component
 */
import { cn } from '@/lib/utils'

// Skeleton - skeleton component
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('bg-accent animate-pulse rounded-md', className)}
      {...props}
    />
  )
}

export { Skeleton }
