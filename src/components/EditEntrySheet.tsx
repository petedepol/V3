import { useState, useEffect } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getEntrySetup, getEntryEventContext } from '@/hooks/useSettings'
import {
  EMPTY_SETTINGS_SETUP,
  type BikeMeasurement,
  type SettingsSetup,
} from '@/types'
import { Save, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EditEntrySheetProps {
  entry: BikeMeasurement | null
  onClose: () => void
  onSave: (setup: SettingsSetup, eventContext: string) => Promise<{ error: Error | null }>
}

export function EditEntrySheet({ entry, onClose, onSave }: EditEntrySheetProps) {
  const [formData, setFormData] = useState<SettingsSetup>({ ...EMPTY_SETTINGS_SETUP })
  const [eventContext, setEventContext] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Prefill form when entry changes
  useEffect(() => {
    if (entry) {
      const setup = getEntrySetup(entry)
      const context = getEntryEventContext(entry)
      setFormData({
        ...EMPTY_SETTINGS_SETUP,
        ...setup,
      })
      setEventContext(context)
      setError(null)
    }
  }, [entry])

  const handleFieldChange = (key: keyof SettingsSetup, value: string) => {
    if (key === 'front_tyre' || key === 'rear_tyre' || key === 'notes') {
      setFormData(prev => ({ ...prev, [key]: value }))
    } else {
      const numValue = value === '' ? null : parseFloat(value)
      setFormData(prev => ({ ...prev, [key]: isNaN(numValue as number) ? null : numValue }))
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    const result = await onSave(formData, eventContext)

    if (result.error) {
      setError(result.error.message)
      setSaving(false)
    } else {
      setSaving(false)
      onClose()
    }
  }

  if (!entry) return null

  return (
    <Sheet open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl">
        <div className="sheet-handle" />
        <SheetHeader className="px-4 pb-2">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-[20px]">Edit Entry</SheetTitle>
            <button onClick={onClose} className="p-2 -mr-2">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100%-140px)] px-4">
          <div className="space-y-4 pb-4">
            {/* Event / Location */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Event / Location</p>
              <div className="ios-card-group">
                <div className="ios-row">
                  <input
                    type="text"
                    value={eventContext}
                    onChange={(e) => setEventContext(e.target.value)}
                    placeholder="e.g. World Cup Leogang"
                    className="flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground/50"
                  />
                </div>
              </div>
            </div>

            {/* Tyres */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Tyres</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-2 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Front</label>
                    <input
                      type="text"
                      value={formData.front_tyre ?? ''}
                      onChange={(e) => handleFieldChange('front_tyre', e.target.value)}
                      placeholder="e.g. Assegai 2.5"
                      className="bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/30"
                    />
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Rear</label>
                    <input
                      type="text"
                      value={formData.rear_tyre ?? ''}
                      onChange={(e) => handleFieldChange('rear_tyre', e.target.value)}
                      placeholder="e.g. Dissector 2.4"
                      className="bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/30"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tyre Pressure */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Tyre Pressure</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-2 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Front</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.front_pressure ?? ''}
                        onChange={(e) => handleFieldChange('front_pressure', e.target.value)}
                        placeholder="0.0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">PSI</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Rear</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.rear_pressure ?? ''}
                        onChange={(e) => handleFieldChange('rear_pressure', e.target.value)}
                        placeholder="0.0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">PSI</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Fork */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Fork</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-2 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Pressure</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.fork_pressure ?? ''}
                        onChange={(e) => handleFieldChange('fork_pressure', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">PSI</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Rebound</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.fork_rebound ?? ''}
                        onChange={(e) => handleFieldChange('fork_rebound', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">clicks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shock */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Shock</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-2 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Pressure</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.shock_pressure ?? ''}
                        onChange={(e) => handleFieldChange('shock_pressure', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">PSI</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Rebound</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.shock_rebound ?? ''}
                        onChange={(e) => handleFieldChange('shock_rebound', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">clicks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Advanced - Compression */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Compression</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-2 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Fork HSC</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.fork_hsc ?? ''}
                        onChange={(e) => handleFieldChange('fork_hsc', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">clicks</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Fork LSC</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.fork_lsc ?? ''}
                        onChange={(e) => handleFieldChange('fork_lsc', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">clicks</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1 border-t border-separator">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Shock HSC</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.shock_hsc ?? ''}
                        onChange={(e) => handleFieldChange('shock_hsc', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">clicks</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1 border-t border-separator">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Shock LSC</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.shock_lsc ?? ''}
                        onChange={(e) => handleFieldChange('shock_lsc', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground">clicks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Volume */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Volume</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-2 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Fork Tokens</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={formData.fork_tokens ?? ''}
                      onChange={(e) => handleFieldChange('fork_tokens', e.target.value)}
                      placeholder="0"
                      className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                    />
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Shock Spacers</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={formData.shock_spacers ?? ''}
                      onChange={(e) => handleFieldChange('shock_spacers', e.target.value)}
                      placeholder="0"
                      className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-16"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Fit */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Fit</p>
              <div className="ios-card-group">
                <div className="grid grid-cols-3 gap-px bg-separator">
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Bar Height</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.handlebar_height ?? ''}
                        onChange={(e) => handleFieldChange('handlebar_height', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-12"
                      />
                      <span className="text-[13px] text-muted-foreground">mm</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Stem</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.stem_length ?? ''}
                        onChange={(e) => handleFieldChange('stem_length', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-12"
                      />
                      <span className="text-[13px] text-muted-foreground">mm</span>
                    </div>
                  </div>
                  <div className="bg-card p-3 flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Saddle</label>
                    <div className="flex items-baseline gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.saddle_height ?? ''}
                        onChange={(e) => handleFieldChange('saddle_height', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[17px] font-medium outline-none placeholder:text-muted-foreground/30 w-12"
                      />
                      <span className="text-[13px] text-muted-foreground">mm</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide mb-1">Notes</p>
              <div className="ios-card-group">
                <div className="p-3">
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Additional notes..."
                    rows={3}
                    className="w-full bg-secondary/50 rounded-lg p-3 text-[15px] outline-none resize-none placeholder:text-muted-foreground/30"
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Sticky Save Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t border-separator safe-area-bottom">
          {error && (
            <p className="text-[13px] text-destructive mb-2 px-1">{error}</p>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-[17px] transition-all',
              saving
                ? 'bg-primary/50 text-primary-foreground/50'
                : 'bg-primary text-primary-foreground active:scale-[0.98]'
            )}
          >
            <Save className="h-5 w-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
