import * as React from 'react'
import { cn } from '@/lib/utils'

interface FieldProps {
  /** Field label */
  label: string
  /** Input value */
  value: string | number | null | undefined
  /** Change handler - receives raw string value */
  onChange?: (value: string) => void
  /** Placeholder text */
  placeholder?: string
  /** Unit suffix (e.g., "PSI", "clicks", "mm") */
  unit?: string
  /** Input mode for mobile keyboards */
  inputMode?: 'text' | 'decimal' | 'numeric'
  /** Size variant */
  size?: 'default' | 'lg'
  /** Read-only mode */
  readOnly?: boolean
  /** Additional className for the wrapper */
  className?: string
}

const Field = React.forwardRef<HTMLInputElement, FieldProps>(
  (
    {
      label,
      value,
      onChange,
      placeholder = '0',
      unit,
      inputMode = 'text',
      size = 'default',
      readOnly = false,
      className,
    },
    ref
  ) => {
    return (
      <div className={cn('flex flex-col', className)}>
        <span className="field-label">{label}</span>
        <div className="flex items-baseline gap-1.5 mt-1.5">
          <input
            ref={ref}
            type="text"
            inputMode={inputMode}
            value={value ?? ''}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            readOnly={readOnly}
            className={cn(
              'field-input bg-transparent outline-none',
              size === 'default' && 'text-[20px] w-14',
              size === 'lg' && 'text-[28px] tracking-tight w-20',
              readOnly && 'cursor-default'
            )}
          />
          {unit && <span className="field-unit">{unit}</span>}
        </div>
      </div>
    )
  }
)
Field.displayName = 'Field'

interface TextFieldProps {
  /** Field label */
  label?: string
  /** Input value */
  value: string
  /** Change handler */
  onChange?: (value: string) => void
  /** Placeholder text */
  placeholder?: string
  /** Additional className */
  className?: string
}

const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, value, onChange, placeholder, className }, ref) => {
    return (
      <div className={cn('flex flex-col', className)}>
        {label && <span className="field-label">{label}</span>}
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/30 mt-1.5"
        />
      </div>
    )
  }
)
TextField.displayName = 'TextField'

export { Field, TextField }
