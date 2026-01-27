import { cn } from '@/lib/utils'

interface TileProps {
  /** Tile label */
  label: string
  /** Current value to display */
  value: string | number | null | undefined
  /** Previous value for comparison */
  prevValue?: string | number | null
  /** Unit suffix (e.g., "PSI", "clicks") */
  unit?: string
  /** Whether the value has changed from previous */
  changed?: boolean
  /** Additional className */
  className?: string
}

function Tile({
  label,
  value,
  prevValue,
  unit,
  changed = false,
  className,
}: TileProps) {
  const hasValue = value != null && value !== ''
  const hasPrev = prevValue != null && prevValue !== ''

  return (
    <div className={cn('tile', className)}>
      <span className="tile-label">{label}</span>
      <div className="flex items-baseline gap-1">
        <span
          className={cn(
            'tile-value',
            changed && hasValue && 'tile-value-changed'
          )}
        >
          {hasValue ? value : '—'}
        </span>
        {hasValue && unit && <span className="tile-unit">{unit}</span>}
      </div>
      {hasPrev && (
        <span className="tile-prev">
          was {prevValue}
        </span>
      )}
    </div>
  )
}

interface DualTileProps {
  /** Tile label */
  label: string
  /** Primary value */
  primary: string | number | null | undefined
  /** Secondary value */
  secondary?: string | number | null
  /** Previous primary value */
  prevPrimary?: string | number | null
  /** Previous secondary value */
  prevSecondary?: string | number | null
  /** Whether primary changed */
  primaryChanged?: boolean
  /** Whether secondary changed */
  secondaryChanged?: boolean
  /** Additional className */
  className?: string
}

function DualTile({
  label,
  primary,
  secondary,
  prevPrimary,
  prevSecondary,
  primaryChanged = false,
  secondaryChanged = false,
  className,
}: DualTileProps) {
  const hasPrimary = primary != null && primary !== ''
  const hasSecondary = secondary != null && secondary !== ''
  const hasPrevPrimary = prevPrimary != null && prevPrimary !== ''
  const hasPrevSecondary = prevSecondary != null && prevSecondary !== ''

  return (
    <div className={cn('tile', className)}>
      <span className="tile-label">{label}</span>
      <div className="flex items-baseline gap-1.5">
        <span
          className={cn(
            'tile-value',
            primaryChanged && hasPrimary && 'tile-value-changed'
          )}
        >
          {hasPrimary ? primary : '—'}
        </span>
        <span className="text-[11px] text-muted-foreground/30">/</span>
        <span
          className={cn(
            'text-[15px] font-medium tabular-nums',
            secondaryChanged && hasSecondary
              ? 'text-primary'
              : 'text-muted-foreground/70'
          )}
        >
          {hasSecondary ? secondary : '—'}
        </span>
      </div>
      {(hasPrevPrimary || hasPrevSecondary) && (
        <span className="tile-prev">
          was {hasPrevPrimary ? prevPrimary : '—'} / {hasPrevSecondary ? prevSecondary : '—'}
        </span>
      )}
    </div>
  )
}

export { Tile, DualTile }
