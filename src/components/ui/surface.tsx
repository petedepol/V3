import * as React from 'react'
import { cn } from '@/lib/utils'

interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual variant */
  variant?: 'default' | 'elevated' | 'grouped'
}

const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-card text-card-foreground',
          variant === 'default' && 'rounded-xl shadow-sm',
          variant === 'elevated' && 'rounded-2xl shadow-md',
          variant === 'grouped' && 'rounded-xl shadow-sm overflow-hidden',
          className
        )}
        {...props}
      />
    )
  }
)
Surface.displayName = 'Surface'

export { Surface }
