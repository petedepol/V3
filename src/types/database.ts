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
          rider_id: string
          bike_kind: string
          type: string
          data: Record<string, unknown>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          rider_id: string
          bike_kind: string
          type: string
          data: Record<string, unknown>
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          rider_id?: string
          bike_kind?: string
          type?: string
          data?: Record<string, unknown>
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type AllowedUser = Database['public']['Tables']['allowed_users']['Row']
export type Rider = Database['public']['Tables']['riders']['Row']
export type BikeMeasurement = Database['public']['Tables']['bike_measurements']['Row']
