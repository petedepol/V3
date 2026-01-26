import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRiders } from '@/hooks/useRiders'
import { useLastOpened } from '@/hooks/useLastOpened'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { BikeWorkspace } from '@/components/BikeWorkspace'
import { BIKE_KINDS, MECHANIC_QUICK_OPENS, type BikeKind, type Rider } from '@/types'
import { ChevronRight, ChevronDown, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

const PRIMARY_BIKES: BikeKind[] = ['Race']
const SECONDARY_BIKES: BikeKind[] = ['Training', 'E-bike', 'Road', 'CX']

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
  const [expandedRiders, setExpandedRiders] = useState<Set<string>>(new Set())

  const quickOpens = useMemo(() => {
    const mechanicName = allowedUser?.name || ''
    return MECHANIC_QUICK_OPENS[mechanicName] || null
  }, [allowedUser?.name])

  const filteredRiders = useMemo(() => {
    if (filterRider === 'all') return riders
    return riders.filter(r => r.id === filterRider)
  }, [riders, filterRider])

  const getQuickOpenRider = (riderName: string) => {
    return riders.find(r => r.name.toLowerCase() === riderName.toLowerCase())
  }

  const toggleExpanded = (riderId: string) => {
    setExpandedRiders(prev => {
      const next = new Set(prev)
      if (next.has(riderId)) {
        next.delete(riderId)
      } else {
        next.add(riderId)
      }
      return next
    })
  }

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
      {/* Fixed Header + Sticky Chips */}
      <div className="shrink-0 safe-top bg-background">
        <div className="max-w-md mx-auto px-4 pt-3 pb-1">
          <h1 className="text-[26px] font-bold tracking-tight">Bikes</h1>
        </div>

        {/* Sticky Rider Filter Chips */}
        <div className="bg-background/80 backdrop-blur-xl border-b border-border/30">
          <div className="max-w-md mx-auto">
            <ScrollArea className="w-full whitespace-nowrap px-4">
              <div className="flex gap-1.5 py-2">
                <button
                  onClick={() => setFilterRider('all')}
                  className={cn(
                    'px-3 py-1 text-[13px] font-medium rounded-full transition-colors shrink-0',
                    filterRider === 'all'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/80 text-secondary-foreground'
                  )}
                >
                  All
                </button>
                {riders.map((rider) => (
                  <button
                    key={rider.id}
                    onClick={() => setFilterRider(rider.id)}
                    className={cn(
                      'px-3 py-1 text-[13px] font-medium rounded-full transition-colors shrink-0',
                      filterRider === rider.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary/80 text-secondary-foreground'
                    )}
                  >
                    {rider.name}
                  </button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="invisible" />
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-auto scroll-container">
        <div className="max-w-md mx-auto px-4 pt-3 pb-28 safe-bottom">
          {/* Quick Open Cards */}
          {(quickOpens || lastOpened) && (
            <div className="space-y-2 mb-4">
              {quickOpens ? (
                quickOpens.map((item) => {
                  const rider = getQuickOpenRider(item.riderName)
                  return (
                    <button
                      key={item.riderName}
                      onClick={() => handleQuickOpen(item.riderName)}
                      className="w-full flex items-center gap-3 p-3 min-h-[52px] rounded-2xl bg-card border border-border/40 active:bg-muted/50 transition-colors"
                    >
                      {rider?.photo ? (
                        <img
                          src={rider.photo}
                          alt={item.riderName}
                          className="h-9 w-9 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shrink-0">
                          <span className="text-[15px] font-semibold">
                            {item.riderName.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-[15px] font-medium truncate">{item.riderName}</p>
                        <p className="text-[12px] text-muted-foreground">Race • Settings</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    </button>
                  )
                })
              ) : lastOpened ? (
                <button
                  onClick={handleContinueLast}
                  className="w-full flex items-center gap-3 p-3 min-h-[52px] rounded-2xl bg-card border border-border/40 active:bg-muted/50 transition-colors"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary shrink-0">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-[15px] font-medium truncate">{lastOpened.riderName}</p>
                    <p className="text-[12px] text-muted-foreground">{lastOpened.bikeKind} • {lastOpened.subTab}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                </button>
              ) : null}
            </div>
          )}

          {/* Bike List */}
          {ridersLoading ? (
            <div className="py-12 text-center">
              <p className="text-[14px] text-muted-foreground">Loading...</p>
            </div>
          ) : riders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-[14px] text-muted-foreground">No riders found</p>
            </div>
          ) : filterRider === 'all' ? (
            /* All riders: grouped by rider with Show more */
            <div className="space-y-3">
              {riders.map((rider) => {
                const isExpanded = expandedRiders.has(rider.id)
                const visibleBikes = isExpanded ? BIKE_KINDS : PRIMARY_BIKES

                return (
                  <div key={rider.id}>
                    {/* Rider header */}
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-1 mb-1">
                      {rider.name}
                    </p>

                    {/* Bike rows */}
                    <div className="rounded-xl bg-card overflow-hidden">
                      {visibleBikes.map((bikeKind, index) => {
                        const isLastOpened = lastOpened?.riderId === rider.id && lastOpened?.bikeKind === bikeKind
                        return (
                          <button
                            key={bikeKind}
                            onClick={() => handleSelectBike(rider, bikeKind)}
                            className={cn(
                              'w-full flex items-center px-4 min-h-[48px] active:bg-muted/50 transition-colors',
                              index > 0 && 'border-t border-border/30'
                            )}
                          >
                            <span className="flex-1 text-left text-[15px]">{bikeKind}</span>
                            {isLastOpened && (
                              <span className="text-[11px] text-primary font-medium mr-2">Recent</span>
                            )}
                            <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                          </button>
                        )
                      })}

                      {/* Show more / Show less toggle */}
                      <button
                        onClick={() => toggleExpanded(rider.id)}
                        className="w-full flex items-center justify-center px-4 min-h-[40px] border-t border-border/30 active:bg-muted/50 transition-colors"
                      >
                        <span className="text-[13px] text-muted-foreground mr-1">
                          {isExpanded ? 'Show less' : `${SECONDARY_BIKES.length} more`}
                        </span>
                        <ChevronDown className={cn(
                          'h-3.5 w-3.5 text-muted-foreground/50 transition-transform',
                          isExpanded && 'rotate-180'
                        )} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            /* Single rider selected: show all bike kinds */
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
                      'w-full flex items-center px-4 min-h-[48px] active:bg-muted/50 transition-colors',
                      index > 0 && 'border-t border-border/30'
                    )}
                  >
                    <span className="flex-1 text-left text-[15px]">{bikeKind}</span>
                    {isLastOpened && (
                      <span className="text-[11px] text-primary font-medium mr-2">Recent</span>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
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
