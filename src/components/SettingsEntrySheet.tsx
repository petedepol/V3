import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getEntrySetup, getEntryEventContext, getEntryMechanicName } from '@/hooks/useSettings'
import {
  SETTINGS_MAIN_FIELDS,
  SETTINGS_ADVANCED_FIELDS,
  displayValue,
  type BikeMeasurement,
  type SettingsSetup,
} from '@/types'
import { Star, Copy, Trash2, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingsEntrySheetProps {
  entry: BikeMeasurement | null
  onClose: () => void
  onToggleRace: () => void
  onCopy: () => void
  onDelete: () => void
  onEdit?: () => void
  isAdmin: boolean
}

export function SettingsEntrySheet({
  entry,
  onClose,
  onToggleRace,
  onCopy,
  onDelete,
  onEdit,
  isAdmin,
}: SettingsEntrySheetProps) {
  if (!entry) return null

  const setup = getEntrySetup(entry)
  const eventContext = getEntryEventContext(entry)
  const mechanicName = getEntryMechanicName(entry)

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const renderField = (field: { key: string; label: string; unit?: string }) => {
    const value = (setup as Record<string, unknown>)?.[field.key]
    if (value === null || value === undefined || value === '') return null

    return (
      <div key={field.key} className="ios-row border-t border-separator">
        <span className="text-[15px] text-muted-foreground flex-1">{field.label}</span>
        <span className="text-[17px]">
          {displayValue(value)}{field.unit ? ` ${field.unit}` : ''}
        </span>
      </div>
    )
  }

  const hasAdvancedFields = SETTINGS_ADVANCED_FIELDS.some(field => {
    const value = (setup as Record<string, unknown>)?.[field.key]
    return value !== null && value !== undefined && value !== ''
  })

  return (
    <Sheet open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
        <div className="sheet-handle" />
        <SheetHeader className="px-4 pb-2">
          <SheetTitle className="text-[20px]">Settings Entry</SheetTitle>
          <p className="text-[13px] text-muted-foreground text-left">
            {formatDateTime(entry.created_at)}
            {mechanicName && ` • by ${mechanicName}`}
          </p>
        </SheetHeader>

        <ScrollArea className="h-[calc(100%-100px)] px-4">
          <div className="space-y-6 pb-8">
            {/* Event Context */}
            {eventContext && (
              <div>
                <p className="ios-section-header px-0">Event / Location</p>
                <div className="ios-card-group">
                  <div className="ios-row">
                    <span className="text-[17px]">{eventContext}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Main Settings */}
            <div>
              <p className="ios-section-header px-0">Settings</p>
              <div className="ios-card-group">
                {SETTINGS_MAIN_FIELDS.map((field, index) => {
                  const value = setup?.[field.key as keyof SettingsSetup]
                  if (value === null || value === undefined || value === '') return null

                  return (
                    <div
                      key={field.key}
                      className={cn('ios-row', index > 0 && 'border-t border-separator')}
                    >
                      <span className="text-[15px] text-muted-foreground flex-1">{field.label}</span>
                      <span className="text-[17px]">
                        {value}{field.unit ? ` ${field.unit}` : ''}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Advanced Settings */}
            {hasAdvancedFields && (
              <div>
                <p className="ios-section-header px-0">Advanced</p>
                <div className="ios-card-group">
                  {SETTINGS_ADVANCED_FIELDS.map((field, index) => {
                    const value = setup?.[field.key as keyof SettingsSetup]
                    if (value === null || value === undefined || value === '') return null

                    return (
                      <div
                        key={field.key}
                        className={cn('ios-row', index > 0 && 'border-t border-separator')}
                      >
                        <span className="text-[15px] text-muted-foreground flex-1">{field.label}</span>
                        <span className="text-[17px]">
                          {value}{field.unit ? ` ${field.unit}` : ''}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Notes */}
            {setup.notes && (
              <div>
                <p className="ios-section-header px-0">Notes</p>
                <div className="ios-card-group">
                  <div className="ios-row">
                    <p className="text-[15px] whitespace-pre-wrap">{setup.notes}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div>
              <p className="ios-section-header px-0">Actions</p>
              <div className="ios-card-group">
                <button
                  onClick={onCopy}
                  className="ios-row w-full"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Copy className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-[17px] text-primary">Copy to Form</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Admin-only: Edit & Delete */}
            {isAdmin && (
              <div>
                <p className="ios-section-header px-0">Admin</p>
                <div className="ios-card-group">
                  {onEdit && (
                    <button
                      onClick={onEdit}
                      className="ios-row w-full"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span className="text-[17px]">Edit Entry</span>
                      </div>
                    </button>
                  )}
                  <button
                    onClick={onDelete}
                    className={cn('ios-row w-full', onEdit && 'border-t border-separator')}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </div>
                      <span className="text-[17px] text-destructive">Delete Entry</span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Mark as Race Toggle - at very bottom */}
            <div>
              <div className="ios-card-group">
                <button
                  onClick={onToggleRace}
                  className="ios-row w-full"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className={cn(
                      'h-8 w-8 rounded-lg flex items-center justify-center',
                      entry.is_race ? 'bg-amber-500/15' : 'bg-secondary'
                    )}>
                      <Star className={cn(
                        'h-4 w-4',
                        entry.is_race ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground'
                      )} />
                    </div>
                    <span className="text-[17px]">Race Settings</span>
                  </div>
                  <div className={cn(
                    'h-7 w-12 rounded-full transition-colors relative',
                    entry.is_race ? 'bg-amber-500' : 'bg-secondary'
                  )}>
                    <div className={cn(
                      'absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform',
                      entry.is_race ? 'translate-x-5' : 'translate-x-0.5'
                    )} />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
