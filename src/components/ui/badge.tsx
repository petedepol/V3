import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center h-[22px] px-2.5 rounded-full text-[11px] font-semibold uppercase tracking-wide',
  {
    variants: {
      variant: {
        accent: 'bg-[color:var(--color-success)] text-[color:var(--color-success-foreground)]',
        muted: 'bg-muted text-muted-foreground',
        primary: 'bg-primary/15 text-primary',
        destructive: 'bg-destructive/15 text-destructive',
      },
    },
    defaultVariants: {
      variant: 'accent',
    },
  }
)

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
