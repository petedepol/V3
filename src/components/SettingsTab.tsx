import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings, filterThisWeek, getChangedFields, getEntrySetup, getEntryMechanicName } from '@/hooks/useSettings'
import { SettingsEntrySheet } from '@/components/SettingsEntrySheet'
import { EditEntrySheet } from '@/components/EditEntrySheet'
import {
  SETTINGS_MAIN_FIELDS,
  SETTINGS_ADVANCED_FIELDS,
  EMPTY_SETTINGS_SETUP,
  displayValue,
  type BikeKind,
  type Rider,
  type BikeMeasurement,
  type SettingsSetup,
  type SettingsFullSpec,
} from '@/types'
import { ChevronDown, ChevronRight, Save, Calendar, Star, Gauge } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingsTabProps {
  rider: Rider
  bikeKind: BikeKind
}

type HistoryFilter = 'recent' | 'week'

export function SettingsTab({ rider, bikeKind }: SettingsTabProps) {
  const { allowedUser } = useAuth()
  const isAdmin = allowedUser?.role === 'admin'

  const {
    entries,
    loading,
    savedEventContext,
    saveSettings,
    updateEntry,
    updateFlags,
    deleteEntry,
  } = useSettings({ riderName: rider.name, bikeKind })

  // Form state
  const [eventContext, setEventContext] = useState(savedEventContext)
  const [formData, setFormData] = useState<SettingsSetup>({ ...EMPTY_SETTINGS_SETUP })
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // History state
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('recent')
  const [selectedEntry, setSelectedEntry] = useState<BikeMeasurement | null>(null)
  const [editingEntry, setEditingEntry] = useState<BikeMeasurement | null>(null)

  // Filtered entries for display
  const displayedEntries = useMemo(() => {
    if (historyFilter === 'week') {
      return filterThisWeek(entries)
    }
    // "recent" = last 5 entries
    return entries.slice(0, 5)
  }, [entries, historyFilter])

  // Get previous entry for comparison (for each displayed entry)
  const getPreviousEntry = (index: number): BikeMeasurement | undefined => {
    // Find this entry in the full entries list and get the next one (older)
    const entry = displayedEntries[index]
    const fullIndex = entries.findIndex(e => e.id === entry.id)
    return entries[fullIndex + 1]
  }

  const handleFieldChange = (key: keyof SettingsSetup, value: string) => {
    const field = [...SETTINGS_MAIN_FIELDS, ...SETTINGS_ADVANCED_FIELDS].find(f => f.key === key)
    if (field?.type === 'number') {
      // Allow empty, or parse as number (including decimals)
      const numValue = value === '' ? null : parseFloat(value)
      setFormData(prev => ({ ...prev, [key]: isNaN(numValue as number) ? null : numValue }))
    } else {
      setFormData(prev => ({ ...prev, [key]: value }))
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)

    const { error } = await saveSettings(formData, eventContext)

    if (error) {
      setSaveError(error.message)
    } else {
      // Reset form after successful save
      setFormData({ ...EMPTY_SETTINGS_SETUP })
    }

    setSaving(false)
  }

  const handleToggleRace = async (entry: BikeMeasurement) => {
    await updateFlags(entry.id, !entry.is_race, entry.is_final)
  }

  const handleDelete = async (entry: BikeMeasurement) => {
    await deleteEntry(entry.id)
    setSelectedEntry(null)
  }

  const handleEdit = (entry: BikeMeasurement) => {
    setSelectedEntry(null)
    setEditingEntry(entry)
  }

  const handleUpdateEntry = async (setup: SettingsSetup, eventContext: string) => {
    if (!editingEntry) return { error: new Error('No entry selected') }
    return updateEntry(editingEntry.id, setup, eventContext)
  }

  // Pre-fill form from an entry
  const handleCopyFromEntry = (entry: BikeMeasurement) => {
    const spec = entry.full_spec as SettingsFullSpec | null
    if (spec?.setup) {
      setFormData({ ...spec.setup })
      if (spec.event_context) {
        setEventContext(spec.event_context)
      }
    }
    setSelectedEntry(null)
  }

  if (loading) {
    return (
      <div className="p-4">
        <div className="settings-card">
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <Gauge className="h-5 w-5 text-muted-foreground/50 animate-pulse" />
              <span className="text-[15px] text-muted-foreground/70">Loading settings...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-40">
      {/* Minimal header */}
      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-xl">
        <div className="flex items-center justify-between px-5 py-4">
          <h1 className="text-[22px] font-semibold tracking-tight">Settings</h1>
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-muted-foreground/40" />
            <span className="text-[13px] text-muted-foreground/60 font-medium">PSI</span>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-5">
        {/* Event / Location field */}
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

        {/* Tyre Pressure - Primary Section */}
        <div>
          <p className="settings-label">Tyre Pressure</p>
          <div className="settings-card overflow-hidden">
            <div className="grid grid-cols-2">
              <div className="p-4 border-r border-separator/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Front</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={formData.front_pressure ?? ''}
                    onChange={(e) => handleFieldChange('front_pressure', e.target.value)}
                    placeholder="0.0"
                    className="bg-transparent text-[28px] font-semibold tracking-tight outline-none placeholder:text-muted-foreground/20 w-20"
                  />
                  <span className="text-[14px] text-muted-foreground/50 font-medium">PSI</span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider">Rear</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={formData.rear_pressure ?? ''}
                    onChange={(e) => handleFieldChange('rear_pressure', e.target.value)}
                    placeholder="0.0"
                    className="bg-transparent text-[28px] font-semibold tracking-tight outline-none placeholder:text-muted-foreground/20 w-20"
                  />
                  <span className="text-[14px] text-muted-foreground/50 font-medium">PSI</span>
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

        {/* Fork Settings */}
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
                    className="bg-transparent text-[20px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                  />
                  <span className="text-[13px] text-muted-foreground/50">PSI</span>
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
                    className="bg-transparent text-[20px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                  />
                  <span className="text-[13px] text-muted-foreground/50">clicks</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shock Settings */}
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
                    className="bg-transparent text-[20px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                  />
                  <span className="text-[13px] text-muted-foreground/50">PSI</span>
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
                    className="bg-transparent text-[20px] font-semibold outline-none placeholder:text-muted-foreground/20 w-14"
                  />
                  <span className="text-[13px] text-muted-foreground/50">clicks</span>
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
              {/* Compression settings */}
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                        />
                        <span className="text-[12px] text-muted-foreground/50">clicks</span>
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                        />
                        <span className="text-[12px] text-muted-foreground/50">clicks</span>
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                        />
                        <span className="text-[12px] text-muted-foreground/50">clicks</span>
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-12"
                        />
                        <span className="text-[12px] text-muted-foreground/50">clicks</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Volume spacers */}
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
                        className="w-full bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 mt-1.5"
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
                        className="w-full bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 mt-1.5"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Fit settings */}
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-10"
                        />
                        <span className="text-[12px] text-muted-foreground/50">mm</span>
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-10"
                        />
                        <span className="text-[12px] text-muted-foreground/50">mm</span>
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
                          className="bg-transparent text-[18px] font-semibold outline-none placeholder:text-muted-foreground/20 w-10"
                        />
                        <span className="text-[12px] text-muted-foreground/50">mm</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes field */}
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

        {/* Sticky Save Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent pt-8 safe-area-bottom">
          {saveError && (
            <p className="text-[13px] text-destructive mb-2 px-1">{saveError}</p>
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
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        {/* History Section */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <p className="settings-label pb-0">History</p>
            <div className="flex gap-1.5">
              <button
                onClick={() => setHistoryFilter('recent')}
                className={cn(
                  'px-3.5 py-1.5 text-[12px] font-semibold rounded-full transition-all',
                  historyFilter === 'recent'
                    ? 'bg-foreground text-background'
                    : 'bg-secondary/80 text-muted-foreground hover:bg-secondary'
                )}
              >
                Recent
              </button>
              <button
                onClick={() => setHistoryFilter('week')}
                className={cn(
                  'px-3.5 py-1.5 text-[12px] font-semibold rounded-full transition-all flex items-center gap-1.5',
                  historyFilter === 'week'
                    ? 'bg-foreground text-background'
                    : 'bg-secondary/80 text-muted-foreground hover:bg-secondary'
                )}
              >
                <Calendar className="h-3 w-3" />
                Week
              </button>
            </div>
          </div>

          {displayedEntries.length === 0 ? (
            <div className="settings-card">
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <Gauge className="h-8 w-8 text-muted-foreground/20" />
                <span className="text-[15px] text-muted-foreground/50">No entries yet</span>
                <span className="text-[13px] text-muted-foreground/30">
                  {historyFilter === 'week' ? 'Nothing recorded this week' : 'Save settings to see history'}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedEntries.map((entry, index) => {
                const setup = getEntrySetup(entry)
                const prevEntry = getPreviousEntry(index)
                const prevSetup = getEntrySetup(prevEntry)
                const changedFields = getChangedFields(setup, prevSetup)

                return (
                  <HistoryCard
                    key={entry.id}
                    entry={entry}
                    setup={setup}
                    prevSetup={prevSetup}
                    changedFields={changedFields}
                    onPress={() => setSelectedEntry(entry)}
                  />
                )
              })}
            </div>
          )}
        </div>

        {/* Entry Detail Sheet */}
        <SettingsEntrySheet
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onToggleRace={() => selectedEntry && handleToggleRace(selectedEntry)}
          onCopy={() => selectedEntry && handleCopyFromEntry(selectedEntry)}
          onDelete={() => selectedEntry && handleDelete(selectedEntry)}
          onEdit={() => selectedEntry && handleEdit(selectedEntry)}
          isAdmin={isAdmin}
        />

        {/* Edit Entry Sheet (admin only) */}
        {isAdmin && (
          <EditEntrySheet
            entry={editingEntry}
            onClose={() => setEditingEntry(null)}
            onSave={handleUpdateEntry}
          />
        )}
      </div>
    </div>
  )
}

interface HistoryCardProps {
  entry: BikeMeasurement
  setup: Partial<SettingsSetup>
  prevSetup: Partial<SettingsSetup>
  changedFields: Set<string>
  onPress: () => void
}

function HistoryCard({
  entry,
  setup,
  prevSetup,
  changedFields,
  onPress,
}: HistoryCardProps) {
  const mechanicName = getEntryMechanicName(entry)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Render a PSI value cell
  const renderPsiCell = (
    key: keyof SettingsSetup,
    label: string
  ) => {
    const value = (setup as Record<string, unknown>)?.[key]
    const prevValue = (prevSetup as Record<string, unknown>)?.[key]
    const hasChanged = changedFields.has(key)
    const hasValue = value != null && value !== ''
    const hasPrev = prevValue != null && prevValue !== ''

    return (
      <div key={key} className="flex flex-col">
        <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">{label}</span>
        <div className="flex items-baseline gap-1">
          <span className={cn(
            'text-[18px] font-semibold tabular-nums tracking-tight',
            hasChanged && hasValue ? 'text-amber-500' : 'text-foreground'
          )}>
            {hasValue ? displayValue(value) : '—'}
          </span>
          {hasValue && <span className="text-[11px] text-muted-foreground/40">PSI</span>}
        </div>
        {hasPrev && (
          <span className="text-[11px] text-muted-foreground/30 tabular-nums">
            was {displayValue(prevValue)}
          </span>
        )}
      </div>
    )
  }

  // Render combined suspension cell (pressure / rebound)
  const renderSuspensionCell = (
    psiKey: keyof SettingsSetup,
    rebKey: keyof SettingsSetup,
    label: string
  ) => {
    const psi = (setup as Record<string, unknown>)?.[psiKey]
    const reb = (setup as Record<string, unknown>)?.[rebKey]
    const prevPsi = (prevSetup as Record<string, unknown>)?.[psiKey]
    const prevReb = (prevSetup as Record<string, unknown>)?.[rebKey]
    const psiChanged = changedFields.has(psiKey)
    const rebChanged = changedFields.has(rebKey)
    const hasPsi = psi != null && psi !== ''
    const hasReb = reb != null && reb !== ''
    const hasPrevPsi = prevPsi != null && prevPsi !== ''
    const hasPrevReb = prevReb != null && prevReb !== ''

    return (
      <div className="flex flex-col">
        <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider font-medium">{label}</span>
        <div className="flex items-baseline gap-1.5">
          <span className={cn(
            'text-[18px] font-semibold tabular-nums tracking-tight',
            psiChanged && hasPsi ? 'text-amber-500' : 'text-foreground'
          )}>
            {hasPsi ? displayValue(psi) : '—'}
          </span>
          <span className="text-[11px] text-muted-foreground/30">/</span>
          <span className={cn(
            'text-[15px] font-medium tabular-nums',
            rebChanged && hasReb ? 'text-amber-500' : 'text-muted-foreground/70'
          )}>
            {hasReb ? displayValue(reb) : '—'}
          </span>
        </div>
        {(hasPrevPsi || hasPrevReb) && (
          <span className="text-[11px] text-muted-foreground/30 tabular-nums">
            was {hasPrevPsi ? displayValue(prevPsi) : '—'} / {hasPrevReb ? displayValue(prevReb) : '—'}
          </span>
        )}
      </div>
    )
  }

  return (
    <button
      onClick={onPress}
      className="w-full text-left settings-card p-4 active:scale-[0.99] transition-transform"
    >
      {/* Header row */}
      <div className="flex items-center justify-between w-full mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-semibold text-foreground">{formatDate(entry.created_at)}</span>
          <span className="text-[12px] text-muted-foreground/50">{formatTime(entry.created_at)}</span>
          {mechanicName && (
            <span className="text-[11px] text-muted-foreground/30 truncate max-w-[80px]">• {mechanicName}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {entry.is_race && (
            <div className="flex items-center gap-1 bg-amber-500/15 px-2 py-0.5 rounded-full">
              <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
              <span className="text-[10px] font-semibold text-amber-500 uppercase">Race</span>
            </div>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
        </div>
      </div>

      {/* 2-column grid of key PSI values */}
      <div className="grid grid-cols-2 gap-4">
        {renderPsiCell('front_pressure', 'Front Tyre')}
        {renderPsiCell('rear_pressure', 'Rear Tyre')}
        {renderSuspensionCell('fork_pressure', 'fork_rebound', 'Fork')}
        {renderSuspensionCell('shock_pressure', 'shock_rebound', 'Shock')}
      </div>
    </button>
  )
}
