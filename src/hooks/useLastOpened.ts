import { useCallback, useState } from 'react'
import { getLastOpened, setLastOpened, clearLastOpened, type LastOpened } from '@/lib/storage'

export function useLastOpened() {
  const [lastOpened, setLastOpenedState] = useState<LastOpened | null>(getLastOpened)

  const saveLastOpened = useCallback((data: LastOpened) => {
    setLastOpened(data)
    setLastOpenedState(data)
  }, [])

  const clearLast = useCallback(() => {
    clearLastOpened()
    setLastOpenedState(null)
  }, [])

  return {
    lastOpened,
    saveLastOpened,
    clearLastOpened: clearLast,
  }
}
