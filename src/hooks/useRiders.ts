import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Rider } from '@/types'

export function useRiders() {
  const [riders, setRiders] = useState<Rider[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    async function fetchRiders() {
      try {
        const { data, error } = await supabase
          .from('riders')
          .select('*')
          .order('name')

        if (error) throw error
        setRiders(data || [])
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchRiders()
  }, [])

  return { riders, loading, error }
}
