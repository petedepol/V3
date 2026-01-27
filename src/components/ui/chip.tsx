import * as React from 'react'
import { cn } from '@/lib/utils'

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether the chip is selected/active */
  active?: boolean
  /** Size variant */
  size?: 'default' | 'sm'
}

const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, active = false, size = 'default', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-all flex-shrink-0',
          size === 'default' && 'h-9 px-4 rounded-[18px] text-[14px]',
          size === 'sm' && 'h-7 px-3 rounded-[14px] text-[12px]',
          active
            ? 'bg-primary text-primary-foreground shadow-[0_2px_8px_hsla(24,100%,55%,0.25)]'
            : 'bg-card text-foreground shadow-sm dark:bg-secondary active:bg-muted active:scale-[0.98]',
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Chip.displayName = 'Chip'

interface SegmentedChipsProps {
  /** Options to display */
  options: { value: string; label: string }[]
  /** Currently selected value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Size variant */
  size?: 'default' | 'sm'
  /** Additional className */
  className?: string
}

function SegmentedChips({
  options,
  value,
  onChange,
  size = 'default',
  className,
}: SegmentedChipsProps) {
  return (
    <div className={cn('flex gap-1.5', className)}>
      {options.map((option) => (
        <Chip
          key={option.value}
          active={value === option.value}
          size={size}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  )
}

export { Chip, SegmentedChips }
