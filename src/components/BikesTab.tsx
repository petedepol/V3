import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRiders } from '@/hooks/useRiders'
import { useLastOpened } from '@/hooks/useLastOpened'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { BikeWorkspace } from '@/components/BikeWorkspace'
import { BIKE_KINDS, MECHANIC_QUICK_OPENS, type BikeKind, type Rider } from '@/types'
import { ChevronRight, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BikesTabProps {
  onOpenWorkspace?: () => void
}

export function BikesTab({ onOpenWorkspace }: BikesTabProps) {
  const { allowedUser } = useAuth()
  const { riders, loading: ridersLoading } = useRiders()
  const { lastOpened, saveLastOpened } = useLastOpened()

  const [selectedRider, setSelectedRider] = useState<Rider | null>(null)
  const [selectedBikeKind, setSelectedBikeKind] = useState<BikeKind | null>(null)
  const [filterRider, setFilterRider] = useState<string>('all')

  const quickOpens = useMemo(() => {
    const mechanicName = allowedUser?.name || ''
    return MECHANIC_QUICK_OPENS[mechanicName] || null
  }, [allowedUser?.name])

  const filteredRiders = useMemo(() => {
    if (filterRider === 'all') return riders
    return riders.filter(r => r.id === filterRider)
  }, [riders, filterRider])

  // For "All" view: flatten into rider+bike rows
  const allBikeRows = useMemo(() => {
    if (filterRider !== 'all') return []
    return riders.flatMap(rider =>
      BIKE_KINDS.map(bikeKind => ({
        rider,
        bikeKind,
        isLastOpened: lastOpened?.riderId === rider.id && lastOpened?.bikeKind === bikeKind,
      }))
    )
  }, [riders, filterRider, lastOpened])

  const handleSelectBike = (rider: Rider, bikeKind: BikeKind) => {
    setSelectedRider(rider)
    setSelectedBikeKind(bikeKind)
    saveLastOpened({
      riderId: rider.id,
      riderName: rider.name,
      bikeKind,
      subTab: 'settings',
    })
    onOpenWorkspace?.()
  }

  const handleQuickOpen = (riderName: string) => {
    const rider = riders.find(r => r.name.toLowerCase() === riderName.toLowerCase())
    if (rider) {
      handleSelectBike(rider, 'Race')
    }
  }

  const handleContinueLast = () => {
    if (!lastOpened) return
    const rider = riders.find(r => r.id === lastOpened.riderId)
    if (rider) {
      setSelectedRider(rider)
      setSelectedBikeKind(lastOpened.bikeKind as BikeKind)
      onOpenWorkspace?.()
    }
  }

  const handleCloseWorkspace = () => {
    setSelectedRider(null)
    setSelectedBikeKind(null)
  }

  const handleSwitchBike = (rider: Rider, bikeKind: BikeKind, subTab: string) => {
    setSelectedRider(rider)
    setSelectedBikeKind(bikeKind)
    saveLastOpened({
      riderId: rider.id,
      riderName: rider.name,
      bikeKind,
      subTab,
    })
  }

  if (selectedRider && selectedBikeKind) {
    return (
      <BikeWorkspace
        rider={selectedRider}
        bikeKind={selectedBikeKind}
        initialSubTab={lastOpened?.riderId === selectedRider.id && lastOpened?.bikeKind === selectedBikeKind
          ? lastOpened.subTab
          : 'settings'}
        riders={riders}
        onClose={handleCloseWorkspace}
        onSwitchBike={handleSwitchBike}
      />
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Constrained content wrapper */}
      <div className="flex-1 overflow-auto scroll-container">
        <div className="max-w-md mx-auto px-4 pt-4 pb-28 safe-top safe-bottom">
          {/* Header */}
          <h1 className="text-[28px] font-bold tracking-tight mb-4">Bikes</h1>

          {/* Quick Open Cards */}
          <div className="space-y-2 mb-5">
            {quickOpens ? (
              quickOpens.map((item) => (
                <button
                  key={item.riderName}
                  onClick={() => handleQuickOpen(item.riderName)}
                  className="w-full flex items-center gap-3 p-3 min-h-[56px] rounded-2xl bg-card border border-border/50 active:bg-muted transition-colors"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shrink-0">
                    <span className="text-[17px] font-semibold">
                      {item.riderName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-[17px] font-medium truncate">{item.riderName}</p>
                    <p className="text-[13px] text-muted-foreground">Race • Settings</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground/40 shrink-0" />
                </button>
              ))
            ) : lastOpened ? (
              <button
                onClick={handleContinueLast}
                className="w-full flex items-center gap-3 p-3 min-h-[56px] rounded-2xl bg-card border border-border/50 active:bg-muted transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary shrink-0">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-[17px] font-medium truncate">{lastOpened.riderName}</p>
                  <p className="text-[13px] text-muted-foreground">{lastOpened.bikeKind} • {lastOpened.subTab}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground/40 shrink-0" />
              </button>
            ) : null}
          </div>

          {/* Rider Filter Chips */}
          <div className="mb-4 -mx-4">
            <ScrollArea className="w-full whitespace-nowrap px-4">
              <div className="flex gap-1.5 py-1">
                <button
                  onClick={() => setFilterRider('all')}
                  className={cn(
                    'px-3 py-1.5 text-[13px] font-medium rounded-full transition-colors',
                    filterRider === 'all'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                  )}
                >
                  All
                </button>
                {riders.map((rider) => (
                  <button
                    key={rider.id}
                    onClick={() => setFilterRider(rider.id)}
                    className={cn(
                      'px-3 py-1.5 text-[13px] font-medium rounded-full transition-colors',
                      filterRider === rider.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                    )}
                  >
                    {rider.name}
                  </button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="invisible" />
            </ScrollArea>
          </div>

          {/* Bike List */}
          {ridersLoading ? (
            <div className="py-12 text-center">
              <p className="text-[15px] text-muted-foreground">Loading...</p>
            </div>
          ) : riders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-[15px] text-muted-foreground">No riders found</p>
            </div>
          ) : filterRider === 'all' ? (
            /* All riders: single flat list */
            <div className="rounded-xl bg-card overflow-hidden">
              {allBikeRows.map(({ rider, bikeKind, isLastOpened }, index) => (
                <button
                  key={`${rider.id}-${bikeKind}`}
                  onClick={() => handleSelectBike(rider, bikeKind)}
                  className={cn(
                    'w-full flex items-center px-4 py-3 min-h-[44px] active:bg-muted transition-colors',
                    index > 0 && 'border-t border-border/50'
                  )}
                >
                  <span className="flex-1 text-left text-[15px]">
                    {rider.name} — {bikeKind}
                  </span>
                  {isLastOpened && (
                    <span className="text-[12px] text-primary font-medium mr-2">Recent</span>
                  )}
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
                </button>
              ))}
            </div>
          ) : (
            /* Single rider selected: show bike kinds */
            <div className="rounded-xl bg-card overflow-hidden">
              {BIKE_KINDS.map((bikeKind, index) => {
                const rider = filteredRiders[0]
                if (!rider) return null
                const isLastOpened = lastOpened?.riderId === rider.id && lastOpened?.bikeKind === bikeKind
                return (
                  <button
                    key={bikeKind}
                    onClick={() => handleSelectBike(rider, bikeKind)}
                    className={cn(
                      'w-full flex items-center px-4 py-3 min-h-[44px] active:bg-muted transition-colors',
                      index > 0 && 'border-t border-border/50'
                    )}
                  >
                    <span className="flex-1 text-left text-[15px]">{bikeKind}</span>
                    {isLastOpened && (
                      <span className="text-[12px] text-primary font-medium mr-2">Recent</span>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
