import * as React from 'react'
import { cn } from '@/lib/utils'

interface StickyActionBarProps {
  /** Content to render inside the action bar */
  children: React.ReactNode
  /** Additional className */
  className?: string
}

function StickyActionBar({ children, className }: StickyActionBarProps) {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 p-4 pt-8',
        'bg-gradient-to-t from-background via-background to-transparent',
        'safe-area-bottom',
        className
      )}
    >
      {children}
    </div>
  )
}

export { StickyActionBar }
