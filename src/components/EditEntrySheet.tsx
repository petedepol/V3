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
import { Save, X, ChevronDown } from 'lucide-react'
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
  const [advancedOpen, setAdvancedOpen] = useState(false)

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
      // Open advanced if there are advanced values
      const hasAdvanced = setup.fork_hsc != null || setup.fork_lsc != null ||
                         setup.shock_hsc != null || setup.shock_lsc != null ||
                         setup.fork_tokens != null || setup.shock_spacers != null ||
                         setup.handlebar_height != null || setup.stem_length != null ||
                         setup.saddle_height != null || setup.notes
      setAdvancedOpen(!!hasAdvanced)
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

        <SheetHeader className="px-5 pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-[22px] font-semibold tracking-tight">Edit Entry</SheetTitle>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center active:bg-secondary/70 transition-colors"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100%-160px)] px-5">
          <div className="space-y-5 pb-4">
            {/* Event / Location */}
            <div>
              <p className="settings-label">Event / Location</p>
              <div className="settings-card">
                <input
                  type="text"
                  value={eventContext}
                  onChange={(e) => setEventContext(e.target.value)}
                  placeholder="e.g. World Cup Leogang"
                  className="w-full bg-transparent text-[16px] outline-none placeholder:text-muted-foreground/40 px-4 py-3.5"
                />
              </div>
            </div>

            {/* Tyre Pressure */}
            <div>
              <p className="settings-label">Tyre Pressure</p>
              <div className="settings-card overflow-hidden">
                <div className="grid grid-cols-2">
                  <div className="p-4 border-r border-separator/30">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Front</span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.front_pressure ?? ''}
                        onChange={(e) => handleFieldChange('front_pressure', e.target.value)}
                        placeholder="0.0"
                        className="bg-transparent text-[24px] font-semibold tracking-tight outline-none placeholder:text-muted-foreground/20 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground/50">PSI</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Rear</span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.rear_pressure ?? ''}
                        onChange={(e) => handleFieldChange('rear_pressure', e.target.value)}
                        placeholder="0.0"
                        className="bg-transparent text-[24px] font-semibold tracking-tight outline-none placeholder:text-muted-foreground/20 w-16"
                      />
                      <span className="text-[13px] text-muted-foreground/50">PSI</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tyres */}
            <div>
              <p className="settings-label">Tyres</p>
              <div className="settings-card overflow-hidden">
                <div className="grid grid-cols-2">
                  <div className="p-4 border-r border-separator/30">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Front</span>
                    <input
                      type="text"
                      value={formData.front_tyre ?? ''}
                      onChange={(e) => handleFieldChange('front_tyre', e.target.value)}
                      placeholder="Assegai 2.5"
                      className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/30 mt-1.5"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Rear</span>
                    <input
                      type="text"
                      value={formData.rear_tyre ?? ''}
                      onChange={(e) => handleFieldChange('rear_tyre', e.target.value)}
                      placeholder="Dissector 2.4"
                      className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/30 mt-1.5"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Fork */}
            <div>
              <p className="settings-label">Fork</p>
              <div className="settings-card overflow-hidden">
                <div className="grid grid-cols-2">
                  <div className="p-4 border-r border-separator/30">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Pressure</span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.fork_pressure ?? ''}
                        onChange={(e) => handleFieldChange('fork_pressure', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                      />
                      <span className="text-[12px] text-muted-foreground/50">PSI</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Rebound</span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.fork_rebound ?? ''}
                        onChange={(e) => handleFieldChange('fork_rebound', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                      />
                      <span className="text-[12px] text-muted-foreground/50">clicks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shock */}
            <div>
              <p className="settings-label">Shock</p>
              <div className="settings-card overflow-hidden">
                <div className="grid grid-cols-2">
                  <div className="p-4 border-r border-separator/30">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Pressure</span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.shock_pressure ?? ''}
                        onChange={(e) => handleFieldChange('shock_pressure', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                      />
                      <span className="text-[12px] text-muted-foreground/50">PSI</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Rebound</span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formData.shock_rebound ?? ''}
                        onChange={(e) => handleFieldChange('shock_rebound', e.target.value)}
                        placeholder="0"
                        className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                      />
                      <span className="text-[12px] text-muted-foreground/50">clicks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Advanced Section (Collapsible) */}
            <div>
              <button
                onClick={() => setAdvancedOpen(!advancedOpen)}
                className="flex items-center gap-2.5 w-full py-2 group"
              >
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground/50 transition-transform duration-200',
                    !advancedOpen && '-rotate-90'
                  )}
                />
                <span className="text-[12px] font-semibold text-muted-foreground/60 uppercase tracking-wider group-hover:text-muted-foreground/80 transition-colors">
                  Advanced
                </span>
                <div className="flex-1 h-px bg-separator/50" />
              </button>

              {advancedOpen && (
                <div className="space-y-5 mt-3 animate-fade-in">
                  {/* Compression */}
                  <div>
                    <p className="settings-label">Compression</p>
                    <div className="settings-card overflow-hidden">
                      <div className="grid grid-cols-2">
                        <div className="p-4 border-r border-b border-separator/30">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Fork HSC</span>
                          <div className="flex items-baseline gap-1.5 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.fork_hsc ?? ''}
                              onChange={(e) => handleFieldChange('fork_hsc', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                            />
                            <span className="text-[11px] text-muted-foreground/50">clicks</span>
                          </div>
                        </div>
                        <div className="p-4 border-b border-separator/30">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Fork LSC</span>
                          <div className="flex items-baseline gap-1.5 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.fork_lsc ?? ''}
                              onChange={(e) => handleFieldChange('fork_lsc', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                            />
                            <span className="text-[11px] text-muted-foreground/50">clicks</span>
                          </div>
                        </div>
                        <div className="p-4 border-r border-separator/30">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Shock HSC</span>
                          <div className="flex items-baseline gap-1.5 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.shock_hsc ?? ''}
                              onChange={(e) => handleFieldChange('shock_hsc', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                            />
                            <span className="text-[11px] text-muted-foreground/50">clicks</span>
                          </div>
                        </div>
                        <div className="p-4">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Shock LSC</span>
                          <div className="flex items-baseline gap-1.5 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.shock_lsc ?? ''}
                              onChange={(e) => handleFieldChange('shock_lsc', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                            />
                            <span className="text-[11px] text-muted-foreground/50">clicks</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Volume */}
                  <div>
                    <p className="settings-label">Volume</p>
                    <div className="settings-card overflow-hidden">
                      <div className="grid grid-cols-2">
                        <div className="p-4 border-r border-separator/30">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Fork Tokens</span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={formData.fork_tokens ?? ''}
                            onChange={(e) => handleFieldChange('fork_tokens', e.target.value)}
                            placeholder="0"
                            className="w-full bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 mt-1.5"
                          />
                        </div>
                        <div className="p-4">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Shock Spacers</span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={formData.shock_spacers ?? ''}
                            onChange={(e) => handleFieldChange('shock_spacers', e.target.value)}
                            placeholder="0"
                            className="w-full bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 mt-1.5"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fit */}
                  <div>
                    <p className="settings-label">Fit</p>
                    <div className="settings-card overflow-hidden">
                      <div className="grid grid-cols-3">
                        <div className="p-4 border-r border-separator/30">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Bar Height</span>
                          <div className="flex items-baseline gap-1 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.handlebar_height ?? ''}
                              onChange={(e) => handleFieldChange('handlebar_height', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-10"
                            />
                            <span className="text-[11px] text-muted-foreground/50">mm</span>
                          </div>
                        </div>
                        <div className="p-4 border-r border-separator/30">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Stem</span>
                          <div className="flex items-baseline gap-1 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.stem_length ?? ''}
                              onChange={(e) => handleFieldChange('stem_length', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-10"
                            />
                            <span className="text-[11px] text-muted-foreground/50">mm</span>
                          </div>
                        </div>
                        <div className="p-4">
                          <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Saddle</span>
                          <div className="flex items-baseline gap-1 mt-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.saddle_height ?? ''}
                              onChange={(e) => handleFieldChange('saddle_height', e.target.value)}
                              placeholder="0"
                              className="bg-transparent text-[16px] font-semibold outline-none placeholder:text-muted-foreground/20 w-10"
                            />
                            <span className="text-[11px] text-muted-foreground/50">mm</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <p className="settings-label">Notes</p>
                    <div className="settings-card">
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Additional notes..."
                        rows={3}
                        className="w-full bg-transparent text-[15px] outline-none resize-none placeholder:text-muted-foreground/30 px-4 py-3"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        {/* Sticky Save Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-card via-card to-transparent pt-8 safe-area-bottom">
          {error && (
            <p className="text-[13px] text-destructive mb-2 px-1">{error}</p>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className={cn(
              'w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-semibold text-[17px] transition-all shadow-lg',
              saving
                ? 'bg-primary/50 text-primary-foreground/50'
                : 'bg-primary text-primary-foreground active:scale-[0.98] active:opacity-90'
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
