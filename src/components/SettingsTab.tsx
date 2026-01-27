import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings, filterThisWeek, getChangedFields, getEntrySetup, getEntryEventContext, getEntryMechanicName } from '@/hooks/useSettings'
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
import { ChevronDown, ChevronRight, Save, Calendar, Star } from 'lucide-react'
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
        <div className="ios-card-group">
          <div className="ios-row justify-center py-8">
            <span className="text-[15px] text-muted-foreground">Loading settings...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 pb-40 space-y-6">
      {/* Event / Location field */}
      <div>
        <p className="ios-section-header px-0">Event / Location</p>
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

      {/* Main Settings Form - v2-style grid */}
      <div>
        <p className="ios-section-header px-0">Tyres</p>
        <div className="ios-card-group">
          <div className="grid grid-cols-2 gap-px bg-separator">
            {/* Front Tyre */}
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
            {/* Rear Tyre */}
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
        <p className="ios-section-header px-0">Tyre Pressure</p>
        <div className="ios-card-group">
          <div className="grid grid-cols-2 gap-px bg-separator">
            <div className="bg-card p-3 flex flex-col gap-1">
              <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Front PSI</label>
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
              <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Rear PSI</label>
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

      {/* Fork Settings */}
      <div>
        <p className="ios-section-header px-0">Fork</p>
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

      {/* Shock Settings */}
      <div>
        <p className="ios-section-header px-0">Shock</p>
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

      {/* Advanced Section (Collapsible) */}
      <div>
        <button
          onClick={() => setAdvancedOpen(!advancedOpen)}
          className="flex items-center gap-2 px-1 py-2 w-full"
        >
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform',
              !advancedOpen && '-rotate-90'
            )}
          />
          <span className="text-[13px] font-medium text-muted-foreground uppercase tracking-wider">
            Advanced
          </span>
        </button>

        {advancedOpen && (
          <div className="space-y-4">
            {/* Compression settings */}
            <div className="ios-card-group">
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide px-3 pt-2">Compression</p>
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

            {/* Volume spacers */}
            <div className="ios-card-group">
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide px-3 pt-2">Volume</p>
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

            {/* Fit settings */}
            <div className="ios-card-group">
              <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide px-3 pt-2">Fit</p>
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

            {/* Notes field */}
            <div className="ios-card-group">
              <div className="p-3 flex flex-col gap-2">
                <label className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes..."
                  rows={3}
                  className="bg-secondary/50 rounded-lg p-3 text-[15px] outline-none resize-none placeholder:text-muted-foreground/30"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Save Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t border-separator safe-area-bottom">
        {saveError && (
          <p className="text-[13px] text-destructive mb-2 px-1">{saveError}</p>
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
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* History Section */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="ios-section-header px-0 pb-0">History</p>
          <div className="flex gap-1">
            <button
              onClick={() => setHistoryFilter('recent')}
              className={cn(
                'px-3 py-1 text-[12px] font-medium rounded-full transition-colors',
                historyFilter === 'recent'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground'
              )}
            >
              Recent
            </button>
            <button
              onClick={() => setHistoryFilter('week')}
              className={cn(
                'px-3 py-1 text-[12px] font-medium rounded-full transition-colors flex items-center gap-1',
                historyFilter === 'week'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground'
              )}
            >
              <Calendar className="h-3 w-3" />
              This Week
            </button>
          </div>
        </div>

        {displayedEntries.length === 0 ? (
          <div className="ios-card-group">
            <div className="ios-row flex-col py-8 gap-2">
              <span className="text-[17px] text-muted-foreground">No entries</span>
              <span className="text-[15px] text-muted-foreground/70">
                {historyFilter === 'week' ? 'No entries this week' : 'Save settings to see history'}
              </span>
            </div>
          </div>
        ) : (
          <div className="ios-card-group">
            {displayedEntries.map((entry, index) => {
              const setup = getEntrySetup(entry)
              const prevEntry = getPreviousEntry(index)
              const prevSetup = getEntrySetup(prevEntry)
              const changedFields = getChangedFields(setup, prevSetup)

              return (
                <HistoryRow
                  key={entry.id}
                  entry={entry}
                  setup={setup}
                  prevSetup={prevSetup}
                  changedFields={changedFields}
                  isFirst={index === 0}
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
  )
}

interface HistoryRowProps {
  entry: BikeMeasurement
  setup: Partial<SettingsSetup>
  prevSetup: Partial<SettingsSetup>
  changedFields: Set<string>
  isFirst: boolean
  onPress: () => void
}

function HistoryRow({
  entry,
  setup,
  prevSetup,
  changedFields,
  isFirst,
  onPress,
}: HistoryRowProps) {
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

  // Render a single field cell with value and optional prev
  const renderCell = (
    key: keyof SettingsSetup,
    label: string,
    unit?: string
  ) => {
    const value = (setup as Record<string, unknown>)?.[key]
    const prevValue = (prevSetup as Record<string, unknown>)?.[key]
    const hasChanged = changedFields.has(key)
    const hasValue = value != null && value !== ''
    const hasPrev = prevValue != null && prevValue !== ''

    return (
      <div key={key} className="flex flex-col">
        <span className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">{label}</span>
        <span className={cn(
          'text-[15px]',
          hasChanged && hasValue && 'text-primary font-medium'
        )}>
          {hasValue ? `${displayValue(value)}${unit ? ` ${unit}` : ''}` : '—'}
        </span>
        {hasChanged && hasPrev && (
          <span className="text-[11px] text-muted-foreground/50">
            was {displayValue(prevValue)}{unit ? ` ${unit}` : ''}
          </span>
        )}
      </div>
    )
  }

  // Render combined field (e.g., "Fork 150 PSI / 8 reb")
  const renderCombo = (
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

    if (!hasPsi && !hasReb) return null

    return (
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground/70 uppercase tracking-wide">{label}</span>
        <div className="flex items-baseline gap-1.5">
          {hasPsi && (
            <span className={cn('text-[15px]', psiChanged && 'text-primary font-medium')}>
              {displayValue(psi)} PSI
            </span>
          )}
          {hasPsi && hasReb && <span className="text-muted-foreground/40">/</span>}
          {hasReb && (
            <span className={cn('text-[15px]', rebChanged && 'text-primary font-medium')}>
              {displayValue(reb)} reb
            </span>
          )}
        </div>
        {(psiChanged && hasPrevPsi) || (rebChanged && hasPrevReb) ? (
          <span className="text-[11px] text-muted-foreground/50">
            was {hasPrevPsi ? `${displayValue(prevPsi)} PSI` : ''}
            {hasPrevPsi && hasPrevReb ? ' / ' : ''}
            {hasPrevReb ? `${displayValue(prevReb)} reb` : ''}
          </span>
        ) : null}
      </div>
    )
  }

  // Check if notes exist for preview
  const notes = setup.notes as string | undefined
  const hasNotes = notes && notes.trim().length > 0

  return (
    <button
      onClick={onPress}
      className={cn(
        'w-full text-left ios-row flex-col items-stretch gap-3 py-3',
        !isFirst && 'border-t border-separator'
      )}
    >
      {/* Header row */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-medium">{formatDate(entry.created_at)}</span>
          <span className="text-[13px] text-muted-foreground">{formatTime(entry.created_at)}</span>
          {mechanicName && (
            <span className="text-[11px] text-muted-foreground/60">by {mechanicName}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {entry.is_race && (
            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-yellow-500/15 text-yellow-600 dark:text-yellow-400">
              <Star className="h-3 w-3 fill-current" />
              <span className="text-[10px] font-semibold">Race</span>
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
        </div>
      </div>

      {/* 2-column grid for main fields */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {renderCell('front_tyre', 'Front Tyre')}
        {renderCell('rear_tyre', 'Rear Tyre')}
        {renderCell('front_pressure', 'Front', 'PSI')}
        {renderCell('rear_pressure', 'Rear', 'PSI')}
        {renderCombo('fork_pressure', 'fork_rebound', 'Fork')}
        {renderCombo('shock_pressure', 'shock_rebound', 'Shock')}
      </div>

      {/* Notes preview (1 line) */}
      {hasNotes && (
        <p className="text-[13px] text-muted-foreground/70 line-clamp-1 italic">
          {notes}
        </p>
      )}
    </button>
  )
}
