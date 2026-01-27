export * from './database'

// UI display values
export type BikeKind = 'Race' | 'Training' | 'E-bike' | 'Road' | 'CX'

export const BIKE_KINDS: BikeKind[] = ['Race', 'Training', 'E-bike', 'Road', 'CX']

// Database stored values (must match check constraint)
export type BikeKindDB = 'race' | 'training' | 'ebike' | 'road' | 'cx'

// Convert UI bike kind to DB format
export function bikeKindToDB(kind: string): BikeKindDB {
  const v = (kind || '').trim().toLowerCase()
  if (v === 'e-bike' || v === 'ebike' || v === 'e bike') return 'ebike'
  if (v === 'cx' || v === 'cyclocross') return 'cx'
  if (v === 'race' || v === 'race bike') return 'race'
  if (v === 'training' || v === 'train') return 'training'
  if (v === 'road') return 'road'
  return 'race' // default fallback
}

// Convert DB bike kind to UI format
export function bikeKindToUI(kind: string): BikeKind {
  const v = (kind || '').trim().toLowerCase()
  if (v === 'ebike' || v === 'e-bike') return 'E-bike'
  if (v === 'cx') return 'CX'
  if (v === 'race') return 'Race'
  if (v === 'training') return 'Training'
  if (v === 'road') return 'Road'
  return 'Race' // default fallback
}

export type WorkspaceSubTab = 'settings' | 'jig' | 'spec' | 'service'

export const WORKSPACE_SUB_TABS: { id: WorkspaceSubTab; label: string }[] = [
  { id: 'settings', label: 'Settings' },
  { id: 'jig', label: 'Jig' },
  { id: 'spec', label: 'Spec' },
  { id: 'service', label: 'Service' },
]

export interface QuickOpenItem {
  riderName: string
  riderId?: string
}

export const MECHANIC_QUICK_OPENS: Record<string, QuickOpenItem[]> = {
  'Pete': [{ riderName: 'Jolanda' }, { riderName: 'Cole' }],
  'Maksym': [{ riderName: 'Luca' }],
  'Cal': [{ riderName: 'Ana' }, { riderName: 'Charlie' }],
}

// Settings form field definitions (keys match v2 snake_case format)
export interface SettingsField {
  key: string
  label: string
  unit?: string
  type: 'text' | 'number'
  placeholder?: string
}

export const SETTINGS_MAIN_FIELDS: SettingsField[] = [
  { key: 'front_tyre', label: 'Tyre Front', type: 'text', placeholder: 'e.g. Maxxis Assegai 2.5' },
  { key: 'rear_tyre', label: 'Tyre Rear', type: 'text', placeholder: 'e.g. Maxxis Dissector 2.4' },
  { key: 'front_pressure', label: 'Pressure Front', type: 'number', unit: 'PSI', placeholder: '0.0' },
  { key: 'rear_pressure', label: 'Pressure Rear', type: 'number', unit: 'PSI', placeholder: '0.0' },
  { key: 'fork_pressure', label: 'Fork Pressure', type: 'number', unit: 'PSI', placeholder: '0' },
  { key: 'fork_rebound', label: 'Fork Rebound', type: 'number', placeholder: 'clicks' },
  { key: 'shock_pressure', label: 'Shock Pressure', type: 'number', unit: 'PSI', placeholder: '0' },
  { key: 'shock_rebound', label: 'Shock Rebound', type: 'number', placeholder: 'clicks' },
]

export const SETTINGS_ADVANCED_FIELDS: SettingsField[] = [
  { key: 'fork_hsc', label: 'Fork HSC', type: 'number', placeholder: 'clicks' },
  { key: 'fork_lsc', label: 'Fork LSC', type: 'number', placeholder: 'clicks' },
  { key: 'shock_hsc', label: 'Shock HSC', type: 'number', placeholder: 'clicks' },
  { key: 'shock_lsc', label: 'Shock LSC', type: 'number', placeholder: 'clicks' },
  { key: 'fork_tokens', label: 'Fork Tokens', type: 'number', placeholder: '0' },
  { key: 'shock_spacers', label: 'Shock Spacers', type: 'number', placeholder: '0' },
  { key: 'handlebar_height', label: 'Handlebar Height', type: 'number', unit: 'mm', placeholder: '0' },
  { key: 'stem_length', label: 'Stem Length', type: 'number', unit: 'mm', placeholder: '0' },
  { key: 'saddle_height', label: 'Saddle Height', type: 'number', unit: 'mm', placeholder: '0' },
]

// Empty settings setup for form initialization (v2 snake_case format)
export const EMPTY_SETTINGS_SETUP: import('./database').SettingsSetup = {
  front_tyre: '',
  rear_tyre: '',
  front_pressure: null,
  rear_pressure: null,
  fork_pressure: null,
  fork_rebound: null,
  shock_pressure: null,
  shock_rebound: null,
  fork_hsc: null,
  fork_lsc: null,
  shock_hsc: null,
  shock_lsc: null,
  fork_tokens: null,
  shock_spacers: null,
  handlebar_height: null,
  stem_length: null,
  saddle_height: null,
  notes: '',
}
