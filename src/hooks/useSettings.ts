import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { getEventContext, setEventContext } from '@/lib/storage'
import { bikeKindToDB } from '@/types'
import type { BikeMeasurement, SettingsFullSpec, SettingsSetup } from '@/types'

interface UseSettingsParams {
  riderName: string
  bikeKind: string
}

interface UseSettingsReturn {
  entries: BikeMeasurement[]
  loading: boolean
  error: Error | null
  savedEventContext: string
  saveSettings: (setup: SettingsSetup, eventContext: string) => Promise<{ error: Error | null }>
  updateEntry: (id: string, setup: SettingsSetup, eventContext: string) => Promise<{ error: Error | null }>
  updateFlags: (id: string, isRace: boolean, isFinal: boolean) => Promise<{ error: Error | null }>
  deleteEntry: (id: string) => Promise<{ error: Error | null }>
  refetch: () => Promise<void>
}

export function useSettings({ riderName, bikeKind }: UseSettingsParams): UseSettingsReturn {
  const { allowedUser } = useAuth()
  const [entries, setEntries] = useState<BikeMeasurement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [savedEventContext] = useState(() => getEventContext())

  const fetchEntries = useCallback(async () => {
    if (!riderName || !bikeKind) {
      setEntries([])
      setLoading(false)
      return
    }

    const bikeKindNormalized = bikeKindToDB(bikeKind)

    try {
      setLoading(true)
      const { data, error: fetchError } = await supabase
        .from('bike_measurements')
        .select('*')
        .eq('rider', riderName)
        .eq('bike_kind', bikeKindNormalized)
        .eq('type', 'settings_mtb')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setEntries(data || [])
      setError(null)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [riderName, bikeKind])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  const saveSettings = useCallback(async (
    setup: SettingsSetup,
    eventContext: string
  ): Promise<{ error: Error | null }> => {
    if (!riderName || !bikeKind) {
      return { error: new Error('Missing required data') }
    }

    const mechanicName = allowedUser?.name || 'Unknown'
    const bikeKindNormalized = bikeKindToDB(bikeKind)

    try {
      const fullSpec: SettingsFullSpec = {
        kind: 'settings_mtb',
        setup,
        event_context: eventContext,
        mechanic_name: mechanicName,
      }

      const { error: insertError } = await supabase
        .from('bike_measurements')
        .insert({
          rider: riderName,
          bike_kind: bikeKindNormalized,
          type: 'settings_mtb',
          full_spec: fullSpec,
          is_race: false,
          is_final: false,
          mechanic: mechanicName,
          timestamp: new Date().toISOString(),
        })

      if (insertError) throw insertError

      // Save event context for future use
      setEventContext(eventContext)

      // Refetch entries
      await fetchEntries()

      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }, [riderName, bikeKind, allowedUser, fetchEntries])

  const updateEntry = useCallback(async (
    id: string,
    setup: SettingsSetup,
    eventContext: string
  ): Promise<{ error: Error | null }> => {
    const mechanicName = allowedUser?.name || 'Unknown'

    try {
      // Get existing entry to preserve flags
      const existing = entries.find(e => e.id === id)
      if (!existing) {
        return { error: new Error('Entry not found') }
      }

      const fullSpec: SettingsFullSpec = {
        kind: 'settings_mtb',
        setup,
        event_context: eventContext,
        mechanic_name: mechanicName,
      }

      const { error: updateError } = await supabase
        .from('bike_measurements')
        .update({
          full_spec: fullSpec,
          mechanic: mechanicName,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)

      if (updateError) throw updateError

      // Update local state
      setEntries(prev => prev.map(entry =>
        entry.id === id ? { ...entry, full_spec: fullSpec, mechanic: mechanicName } : entry
      ))

      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }, [allowedUser, entries])

  const updateFlags = useCallback(async (
    id: string,
    isRace: boolean,
    isFinal: boolean
  ): Promise<{ error: Error | null }> => {
    try {
      const { error: updateError } = await supabase
        .from('bike_measurements')
        .update({ is_race: isRace, is_final: isFinal })
        .eq('id', id)

      if (updateError) throw updateError

      // Update local state
      setEntries(prev => prev.map(entry =>
        entry.id === id ? { ...entry, is_race: isRace, is_final: isFinal } : entry
      ))

      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }, [])

  const deleteEntry = useCallback(async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error: deleteError } = await supabase
        .from('bike_measurements')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      // Remove from local state
      setEntries(prev => prev.filter(entry => entry.id !== id))

      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }, [])

  return {
    entries,
    loading,
    error,
    savedEventContext,
    saveSettings,
    updateEntry,
    updateFlags,
    deleteEntry,
    refetch: fetchEntries,
  }
}

// Helper to get the start of the current week (Monday)
export function getWeekStart(): Date {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1) // Adjust when day is Sunday
  const monday = new Date(now.setHours(0, 0, 0, 0))
  monday.setDate(diff)
  return monday
}

// Helper to filter entries for "This week" (Mon-Sun)
export function filterThisWeek(entries: BikeMeasurement[]): BikeMeasurement[] {
  const weekStart = getWeekStart()
  return entries.filter(entry => new Date(entry.created_at) >= weekStart)
}

// Helper to extract setup from a row (backward compatible with v2 format)
export function getEntrySetup(row: BikeMeasurement | null | undefined): Partial<SettingsSetup> {
  if (!row) return {}
  
  const fullSpec = row.full_spec as SettingsFullSpec | null
  
  // v2 shape: full_spec.setup contains the fields
  if (fullSpec?.setup) {
    return fullSpec.setup
  }
  
  // Fallback: if full_spec exists but no setup property, maybe it's flat
  if (fullSpec && typeof fullSpec === 'object') {
    return fullSpec as unknown as Partial<SettingsSetup>
  }
  
  return {}
}

// Helper to get event context from a row
export function getEntryEventContext(row: BikeMeasurement | null | undefined): string {
  if (!row) return ''
  const fullSpec = row.full_spec as SettingsFullSpec | null
  return fullSpec?.event_context ?? ''
}

// Helper to get mechanic name from a row
export function getEntryMechanicName(row: BikeMeasurement | null | undefined): string {
  if (!row) return ''
  // First try full_spec.mechanic_name (v3), then row.mechanic (v2)
  const fullSpec = row.full_spec as SettingsFullSpec | null
  return fullSpec?.mechanic_name ?? row.mechanic ?? ''
}

// Helper to normalize a value for comparison (handles comma decimals)
function normalizeForCompare(v: unknown): string {
  if (v == null || v === '') return ''
  return String(v).replace(',', '.').trim().toLowerCase()
}

// Helper to compare two setups and find changed fields
export function getChangedFields(
  current: Partial<SettingsSetup> | undefined,
  previous: Partial<SettingsSetup> | undefined
): Set<string> {
  const changed = new Set<string>()
  if (!current || !previous) return changed

  const allKeys = new Set([...Object.keys(current), ...Object.keys(previous)])
  
  for (const key of allKeys) {
    const currentVal = normalizeForCompare((current as Record<string, unknown>)[key])
    const prevVal = normalizeForCompare((previous as Record<string, unknown>)[key])
    
    // Skip if both are empty
    if (currentVal === '' && prevVal === '') continue
    
    if (currentVal !== prevVal) {
      changed.add(key)
    }
  }
  return changed
}
