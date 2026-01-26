export * from './database'

export type BikeKind = 'Race' | 'Training' | 'E-bike' | 'Road' | 'CX'

export const BIKE_KINDS: BikeKind[] = ['Race', 'Training', 'E-bike', 'Road', 'CX']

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
