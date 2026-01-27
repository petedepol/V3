import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { bikeKindToDB } from '@/types'
import type { BikeMeasurement } from '@/types'

interface UseBikeMeasurementsParams {
  riderName: string | null
  bikeKind: string | null
  type?: string
}

export function useBikeMeasurements({ riderName, bikeKind, type = 'settings_mtb' }: UseBikeMeasurementsParams) {
  const [measurements, setMeasurements] = useState<BikeMeasurement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    async function fetchMeasurements() {
      if (!riderName || !bikeKind) {
        setMeasurements([])
        setLoading(false)
        return
      }

      const bikeKindNormalized = bikeKindToDB(bikeKind)

      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('bike_measurements')
          .select('*')
          .eq('rider', riderName)
          .eq('bike_kind', bikeKindNormalized)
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
  }, [riderName, bikeKind, type])

  return { measurements, loading, error }
}
