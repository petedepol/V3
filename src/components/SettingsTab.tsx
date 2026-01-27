import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings, filterThisWeek, getChangedFields, getEntrySetup, getEntryEventContext, getEntryMechanicName } from '@/hooks/useSettings'
import { SettingsEntrySheet } from '@/components/SettingsEntrySheet'
import {
  SETTINGS_MAIN_FIELDS,
  SETTINGS_ADVANCED_FIELDS,
  EMPTY_SETTINGS_SETUP,
  displayValue,
  type BikeKind,
  type Rider,
  type BikeMeasurement,
  type SettingsSetup,
} from '@/types'
import { ChevronDown, ChevronRight, Save, Calendar, Star, Flag } from 'lucide-react'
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

  const handleToggleFlag = async (entry: BikeMeasurement, flag: 'race' | 'final') => {
    const newIsRace = flag === 'race' ? !entry.is_race : entry.is_race
    const newIsFinal = flag === 'final' ? !entry.is_final : entry.is_final
    await updateFlags(entry.id, newIsRace, newIsFinal)
  }

  const handleDelete = async (entry: BikeMeasurement) => {
    await deleteEntry(entry.id)
    setSelectedEntry(null)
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
    <div className="p-4 pb-32 space-y-6">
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

      {/* Main Settings Form */}
      <div>
        <p className="ios-section-header px-0">Settings</p>
        <div className="ios-card-group">
          {SETTINGS_MAIN_FIELDS.map((field, index) => (
            <div
              key={field.key}
              className={cn('ios-row', index > 0 && 'border-t border-separator')}
            >
              <label className="text-[15px] text-muted-foreground min-w-[120px]">
                {field.label}
              </label>
              <div className="flex-1 flex items-center gap-2">
                <input
                  type={field.type === 'number' ? 'text' : 'text'}
                  inputMode={field.type === 'number' ? 'decimal' : 'text'}
                  value={formData[field.key as keyof SettingsSetup] ?? ''}
                  onChange={(e) => handleFieldChange(field.key as keyof SettingsSetup, e.target.value)}
                  placeholder={field.placeholder}
                  className="flex-1 bg-transparent text-[17px] text-right outline-none placeholder:text-muted-foreground/30"
                />
                {field.unit && (
                  <span className="text-[13px] text-muted-foreground w-8">{field.unit}</span>
                )}
              </div>
            </div>
          ))}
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
          <div className="ios-card-group">
            {SETTINGS_ADVANCED_FIELDS.map((field, index) => (
              <div
                key={field.key}
                className={cn('ios-row', index > 0 && 'border-t border-separator')}
              >
                <label className="text-[15px] text-muted-foreground min-w-[120px]">
                  {field.label}
                </label>
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={formData[field.key as keyof SettingsSetup] ?? ''}
                    onChange={(e) => handleFieldChange(field.key as keyof SettingsSetup, e.target.value)}
                    placeholder={field.placeholder}
                    className="flex-1 bg-transparent text-[17px] text-right outline-none placeholder:text-muted-foreground/30"
                  />
                  {field.unit && (
                    <span className="text-[13px] text-muted-foreground w-8">{field.unit}</span>
                  )}
                </div>
              </div>
            ))}

            {/* Notes field */}
            <div className="ios-row flex-col items-stretch gap-2 border-t border-separator">
              <label className="text-[15px] text-muted-foreground">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional notes..."
                rows={3}
                className="bg-secondary/50 rounded-lg p-3 text-[15px] outline-none resize-none placeholder:text-muted-foreground/30"
              />
            </div>
          </div>
        )}
      </div>

      {/* Save Button */}
      <div>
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
                  onToggleFlag={(flag) => handleToggleFlag(entry, flag)}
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
        onToggleFlag={(flag) => selectedEntry && handleToggleFlag(selectedEntry, flag)}
        onCopy={() => selectedEntry && handleCopyFromEntry(selectedEntry)}
        onDelete={() => selectedEntry && handleDelete(selectedEntry)}
        isAdmin={isAdmin}
      />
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
  onToggleFlag: (flag: 'race' | 'final') => void
}

function HistoryRow({
  entry,
  setup,
  prevSetup,
  changedFields,
  isFirst,
  onPress,
}: HistoryRowProps) {
  const eventContext = getEntryEventContext(entry)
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

  const renderValue = (
    key: keyof SettingsSetup,
    label: string,
    unit?: string
  ) => {
    const value = (setup as Record<string, unknown>)?.[key]
    const prevValue = (prevSetup as Record<string, unknown>)?.[key]
    const hasChanged = changedFields.has(key)
    
    // Skip if both are empty/null
    if ((value == null || value === '') && (prevValue == null || prevValue === '')) return null

    return (
      <div key={key} className="flex items-baseline gap-1">
        <span className="text-[13px] text-muted-foreground">{label}:</span>
        <span className={cn('text-[13px]', hasChanged && 'font-medium text-primary')}>
          {displayValue(value)}{unit ? ` ${unit}` : ''}
        </span>
        {hasChanged && prevValue != null && prevValue !== '' && (
          <span className="text-[11px] text-muted-foreground/60">
            (Prev: {displayValue(prevValue)})
          </span>
        )}
      </div>
    )
  }

  return (
    <button
      onClick={onPress}
      className={cn(
        'w-full text-left ios-row flex-col items-stretch gap-2',
        !isFirst && 'border-t border-separator'
      )}
    >
      {/* Header row */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-medium">{formatDate(entry.created_at)}</span>
          <span className="text-[13px] text-muted-foreground">{formatTime(entry.created_at)}</span>
          {mechanicName && (
            <span className="text-[12px] text-muted-foreground/70">by {mechanicName}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {/* Race/Final badges */}
          {entry.is_race && (
            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
              <Star className="h-3 w-3" />
              <span className="text-[10px] font-medium">Race</span>
            </span>
          )}
          {entry.is_final && (
            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-green-500/10 text-green-600 dark:text-green-400">
              <Flag className="h-3 w-3" />
              <span className="text-[10px] font-medium">Final</span>
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
        </div>
      </div>

      {/* Event context */}
      {eventContext && (
        <p className="text-[13px] text-muted-foreground">{eventContext}</p>
      )}

      {/* Key fields summary */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {renderValue('front_tyre', 'F Tyre')}
        {renderValue('rear_tyre', 'R Tyre')}
        {renderValue('front_pressure', 'F', 'PSI')}
        {renderValue('rear_pressure', 'R', 'PSI')}
        {renderValue('fork_pressure', 'Fork', 'PSI')}
        {renderValue('fork_rebound', 'Fork Reb')}
        {renderValue('shock_pressure', 'Shock', 'PSI')}
        {renderValue('shock_rebound', 'Shock Reb')}
      </div>
    </button>
  )
}
