// Settings setup fields (main + advanced) - uses v2 snake_case format
export interface SettingsSetup {
  // Main fields
  front_tyre: string
  rear_tyre: string
  front_pressure: string | number | null  // PSI (string for backward compat with "16,5")
  rear_pressure: string | number | null   // PSI
  fork_pressure: string | number | null   // PSI
  fork_rebound: string | number | null
  shock_pressure: string | number | null  // PSI
  shock_rebound: string | number | null
  // Advanced fields
  fork_hsc: string | number | null        // High-speed compression
  fork_lsc: string | number | null        // Low-speed compression
  shock_hsc: string | number | null
  shock_lsc: string | number | null
  fork_tokens: string | number | null
  shock_spacers: string | number | null
  handlebar_height: string | number | null
  stem_length: string | number | null
  saddle_height: string | number | null
  notes: string
}

// Helper to normalize values (handle comma decimals, strings, etc.)
export function normalizeNumber(v: unknown): number | null {
  if (v == null || v === '') return null
  const s = String(v).replace(',', '.').trim()
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

// Helper to display a value (keeps original format for display)
export function displayValue(v: unknown): string {
  if (v == null || v === '') return '—'
  return String(v)
}

// Full spec JSON structure
export interface SettingsFullSpec {
  kind: 'settings_mtb'
  setup: SettingsSetup
  event_context: string
  mechanic_name?: string
}

export interface Database {
  public: {
    Tables: {
      allowed_users: {
        Row: {
          id: string
          email: string
          name: string
          role: string
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role: string
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: string
          active?: boolean
          created_at?: string
        }
      }
      riders: {
        Row: {
          id: string
          name: string
          photo?: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          photo?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          photo?: string | null
          created_at?: string
        }
      }
      bike_measurements: {
        Row: {
          id: string
          rider: string
          bike_kind: string
          type: string
          data: Record<string, unknown>
          full_spec: SettingsFullSpec | null
          is_race: boolean
          is_final: boolean
          created_at: string
          updated_at: string
          mechanic: string | null
          timestamp: string | null
        }
        Insert: {
          id?: string
          rider: string
          bike_kind: string
          type: string
          data?: Record<string, unknown>
          full_spec?: SettingsFullSpec | null
          is_race?: boolean
          is_final?: boolean
          created_at?: string
          updated_at?: string
          mechanic?: string | null
          timestamp?: string | null
        }
        Update: {
          id?: string
          rider?: string
          bike_kind?: string
          type?: string
          data?: Record<string, unknown>
          full_spec?: SettingsFullSpec | null
          is_race?: boolean
          is_final?: boolean
          created_at?: string
          updated_at?: string
          mechanic?: string | null
          timestamp?: string | null
        }
      }
    }
  }
}

export type AllowedUser = Database['public']['Tables']['allowed_users']['Row']
export type Rider = Database['public']['Tables']['riders']['Row']
export type BikeMeasurement = Database['public']['Tables']['bike_measurements']['Row']
