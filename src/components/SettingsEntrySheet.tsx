import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getEntrySetup, getEntryEventContext, getEntryMechanicName } from '@/hooks/useSettings'
import {
  SETTINGS_ADVANCED_FIELDS,
  displayValue,
  type BikeMeasurement,
  type SettingsSetup,
} from '@/types'
import { Star, Copy, Trash2, Pencil, MapPin, Gauge } from 'lucide-react'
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
    return {
      date: date.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
  }

  const { date, time } = formatDateTime(entry.created_at)

  const hasAdvancedFields = SETTINGS_ADVANCED_FIELDS.some(field => {
    const value = (setup as Record<string, unknown>)?.[field.key]
    return value !== null && value !== undefined && value !== ''
  })

  // Render a PSI value cell for the main grid
  const renderPsiCell = (value: unknown, label: string, unit: string = 'PSI') => {
    const hasValue = value != null && value !== ''
    return (
      <div className="flex flex-col">
        <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">{label}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-[20px] font-semibold tabular-nums tracking-tight text-foreground">
            {hasValue ? displayValue(value) : '—'}
          </span>
          {hasValue && <span className="text-[12px] text-muted-foreground/40">{unit}</span>}
        </div>
      </div>
    )
  }

  // Render combined suspension value (PSI / rebound)
  const renderSuspensionCell = (psi: unknown, rebound: unknown, label: string) => {
    const hasPsi = psi != null && psi !== ''
    const hasReb = rebound != null && rebound !== ''
    return (
      <div className="flex flex-col">
        <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">{label}</span>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[20px] font-semibold tabular-nums tracking-tight text-foreground">
            {hasPsi ? displayValue(psi) : '—'}
          </span>
          <span className="text-[12px] text-muted-foreground/30">/</span>
          <span className="text-[16px] font-medium tabular-nums text-muted-foreground/70">
            {hasReb ? displayValue(rebound) : '—'}
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground/30">PSI / clicks</span>
      </div>
    )
  }

  return (
    <Sheet open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
        <div className="sheet-handle" />

        <SheetHeader className="px-5 pb-4">
          <div className="flex items-start justify-between">
            <div>
              <SheetTitle className="text-[22px] font-semibold tracking-tight text-left">
                {date}
              </SheetTitle>
              <p className="text-[14px] text-muted-foreground/60 text-left mt-0.5">
                {time}
                {mechanicName && ` • ${mechanicName}`}
              </p>
            </div>
            {entry.is_race && (
              <div className="flex items-center gap-1.5 bg-amber-500/15 px-3 py-1.5 rounded-full">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                <span className="text-[12px] font-semibold text-amber-500 uppercase">Race</span>
              </div>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100%-100px)] px-5">
          <div className="space-y-5 pb-8">
            {/* Event Context */}
            {eventContext && (
              <div className="settings-card p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground/50 uppercase tracking-wider font-medium">Location</span>
                    <p className="text-[16px] font-medium">{eventContext}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Main PSI Values - 2x2 Grid */}
            <div>
              <p className="settings-label">Pressure</p>
              <div className="settings-card overflow-hidden">
                <div className="grid grid-cols-2">
                  <div className="p-4 border-r border-b border-separator/30">
                    {renderPsiCell(setup.front_pressure, 'Front Tyre')}
                  </div>
                  <div className="p-4 border-b border-separator/30">
                    {renderPsiCell(setup.rear_pressure, 'Rear Tyre')}
                  </div>
                  <div className="p-4 border-r border-separator/30">
                    {renderSuspensionCell(setup.fork_pressure, setup.fork_rebound, 'Fork')}
                  </div>
                  <div className="p-4">
                    {renderSuspensionCell(setup.shock_pressure, setup.shock_rebound, 'Shock')}
                  </div>
                </div>
              </div>
            </div>

            {/* Tyres */}
            {(setup.front_tyre || setup.rear_tyre) && (
              <div>
                <p className="settings-label">Tyres</p>
                <div className="settings-card overflow-hidden">
                  <div className="grid grid-cols-2">
                    <div className="p-4 border-r border-separator/30">
                      <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">Front</span>
                      <p className="text-[15px] font-medium mt-1">{setup.front_tyre || '—'}</p>
                    </div>
                    <div className="p-4">
                      <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">Rear</span>
                      <p className="text-[15px] font-medium mt-1">{setup.rear_tyre || '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Advanced Settings - Only if present */}
            {hasAdvancedFields && (
              <div>
                <p className="settings-label">Advanced</p>
                <div className="settings-card p-4 space-y-4">
                  {/* Compression */}
                  {(setup.fork_hsc || setup.fork_lsc || setup.shock_hsc || setup.shock_lsc) && (
                    <div>
                      <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">Compression</span>
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        {setup.fork_hsc != null && (
                          <div className="flex items-baseline gap-2">
                            <span className="text-[13px] text-muted-foreground/60">Fork HSC</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.fork_hsc}</span>
                          </div>
                        )}
                        {setup.fork_lsc != null && (
                          <div className="flex items-baseline gap-2">
                            <span className="text-[13px] text-muted-foreground/60">Fork LSC</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.fork_lsc}</span>
                          </div>
                        )}
                        {setup.shock_hsc != null && (
                          <div className="flex items-baseline gap-2">
                            <span className="text-[13px] text-muted-foreground/60">Shock HSC</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.shock_hsc}</span>
                          </div>
                        )}
                        {setup.shock_lsc != null && (
                          <div className="flex items-baseline gap-2">
                            <span className="text-[13px] text-muted-foreground/60">Shock LSC</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.shock_lsc}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Volume */}
                  {(setup.fork_tokens != null || setup.shock_spacers != null) && (
                    <div>
                      <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">Volume</span>
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        {setup.fork_tokens != null && (
                          <div className="flex items-baseline gap-2">
                            <span className="text-[13px] text-muted-foreground/60">Fork Tokens</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.fork_tokens}</span>
                          </div>
                        )}
                        {setup.shock_spacers != null && (
                          <div className="flex items-baseline gap-2">
                            <span className="text-[13px] text-muted-foreground/60">Shock Spacers</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.shock_spacers}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Fit */}
                  {(setup.handlebar_height != null || setup.stem_length != null || setup.saddle_height != null) && (
                    <div>
                      <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">Fit</span>
                      <div className="grid grid-cols-3 gap-3 mt-2">
                        {setup.handlebar_height != null && (
                          <div className="flex items-baseline gap-1">
                            <span className="text-[13px] text-muted-foreground/60">Bar</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.handlebar_height}</span>
                            <span className="text-[11px] text-muted-foreground/40">mm</span>
                          </div>
                        )}
                        {setup.stem_length != null && (
                          <div className="flex items-baseline gap-1">
                            <span className="text-[13px] text-muted-foreground/60">Stem</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.stem_length}</span>
                            <span className="text-[11px] text-muted-foreground/40">mm</span>
                          </div>
                        )}
                        {setup.saddle_height != null && (
                          <div className="flex items-baseline gap-1">
                            <span className="text-[13px] text-muted-foreground/60">Saddle</span>
                            <span className="text-[15px] font-medium tabular-nums">{setup.saddle_height}</span>
                            <span className="text-[11px] text-muted-foreground/40">mm</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Notes */}
            {setup.notes && (
              <div>
                <p className="settings-label">Notes</p>
                <div className="settings-card p-4">
                  <p className="text-[15px] text-foreground/90 whitespace-pre-wrap leading-relaxed">{setup.notes}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div>
              <p className="settings-label">Actions</p>
              <div className="settings-card overflow-hidden">
                <button
                  onClick={onCopy}
                  className="w-full flex items-center gap-4 p-4 active:bg-secondary/50 transition-colors"
                >
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Copy className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-[16px] font-medium text-primary">Copy to Form</span>
                </button>
              </div>
            </div>

            {/* Admin-only: Edit & Delete */}
            {isAdmin && (
              <div>
                <p className="settings-label">Admin</p>
                <div className="settings-card overflow-hidden">
                  {onEdit && (
                    <button
                      onClick={onEdit}
                      className="w-full flex items-center gap-4 p-4 active:bg-secondary/50 transition-colors border-b border-separator/30"
                    >
                      <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center">
                        <Pencil className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <span className="text-[16px] font-medium">Edit Entry</span>
                    </button>
                  )}
                  <button
                    onClick={onDelete}
                    className="w-full flex items-center gap-4 p-4 active:bg-secondary/50 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                      <Trash2 className="h-5 w-5 text-destructive" />
                    </div>
                    <span className="text-[16px] font-medium text-destructive">Delete Entry</span>
                  </button>
                </div>
              </div>
            )}

            {/* Mark as Race Toggle - at very bottom */}
            <div className="settings-card overflow-hidden">
              <button
                onClick={onToggleRace}
                className="w-full flex items-center justify-between p-4 active:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'h-10 w-10 rounded-xl flex items-center justify-center transition-colors',
                    entry.is_race ? 'bg-amber-500/15' : 'bg-secondary'
                  )}>
                    <Star className={cn(
                      'h-5 w-5 transition-colors',
                      entry.is_race ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground'
                    )} />
                  </div>
                  <div className="text-left">
                    <span className="text-[16px] font-medium block">Race Settings</span>
                    <span className="text-[13px] text-muted-foreground/60">Mark as official race setup</span>
                  </div>
                </div>
                <div className={cn(
                  'h-8 w-14 rounded-full transition-colors relative flex-shrink-0',
                  entry.is_race ? 'bg-amber-500' : 'bg-secondary'
                )}>
                  <div className={cn(
                    'absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-transform',
                    entry.is_race ? 'translate-x-7' : 'translate-x-1'
                  )} />
                </div>
              </button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
