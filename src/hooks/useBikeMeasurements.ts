import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { BikeMeasurement } from '@/types'

interface UseBikeMeasurementsParams {
  riderId: string | null
  bikeKind: string | null
  type?: string
}

export function useBikeMeasurements({ riderId, bikeKind, type = 'settings_mtb' }: UseBikeMeasurementsParams) {
  const [measurements, setMeasurements] = useState<BikeMeasurement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    async function fetchMeasurements() {
      if (!riderId || !bikeKind) {
        setMeasurements([])
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('bike_measurements')
          .select('*')
          .eq('rider_id', riderId)
          .eq('bike_kind', bikeKind)
          .eq('type', type)
          .order('created_at', { ascending: false })

        if (error) throw error
        setMeasurements(data || [])
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchMeasurements()
  }, [riderId, bikeKind, type])

  return { measurements, loading, error }
}
