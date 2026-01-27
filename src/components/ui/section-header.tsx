import * as React from 'react'
import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  /** Section title */
  title: string
  /** Optional icon to show before title */
  icon?: React.ReactNode
  /** Optional action element on the right */
  action?: React.ReactNode
  /** Additional className */
  className?: string
}

function SectionHeader({
  title,
  icon,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between mb-3', className)}>
      <div className="flex items-center gap-2 px-1">
        {icon && (
          <span className="text-primary/70">{icon}</span>
        )}
        <span className="text-[12px] font-semibold text-muted-foreground/70 uppercase tracking-wider">
          {title}
        </span>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export { SectionHeader }
