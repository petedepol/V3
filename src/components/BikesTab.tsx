import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRiders } from '@/hooks/useRiders'
import { useLastOpened } from '@/hooks/useLastOpened'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { BikeWorkspace } from '@/components/BikeWorkspace'
import { BIKE_KINDS, MECHANIC_QUICK_OPENS, type BikeKind, type Rider } from '@/types'
import { ChevronRight } from 'lucide-react'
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

  // Get quick opens (favourite riders) for current mechanic
  const quickOpens = useMemo(() => {
    const mechanicName = allowedUser?.name || ''
    return MECHANIC_QUICK_OPENS[mechanicName] || []
  }, [allowedUser?.name])

  // Set of favourite rider names (lowercase for comparison)
  const favouriteRiderNames = useMemo(() => {
    return new Set(quickOpens.map(q => q.riderName.toLowerCase()))
  }, [quickOpens])

  // Non-favourite riders (for "All" view)
  const nonFavouriteRiders = useMemo(() => {
    return riders.filter(r => !favouriteRiderNames.has(r.name.toLowerCase()))
  }, [riders, favouriteRiderNames])

  // Get rider by name (for quick opens)
  const getRiderByName = (riderName: string) => {
    return riders.find(r => r.name.toLowerCase() === riderName.toLowerCase())
  }

  // Get rider by ID (for single rider view)
  const getSelectedRider = useMemo(() => {
    if (filterRider === 'all') return null
    return riders.find(r => r.id === filterRider) || null
  }, [riders, filterRider])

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
    const rider = getRiderByName(riderName)
    if (rider) {
      handleSelectBike(rider, 'Race')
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

  // Workspace view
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
                    'px-3 py-1.5 text-[13px] font-medium rounded-full transition-colors shrink-0',
                    filterRider === 'all'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/80 text-secondary-foreground active:bg-secondary'
                  )}
                >
                  All
                </button>
                {riders.map((rider) => (
                  <button
                    key={rider.id}
                    onClick={() => setFilterRider(rider.id)}
                    className={cn(
                      'px-3 py-1.5 text-[13px] font-medium rounded-full transition-colors shrink-0',
                      filterRider === rider.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary/80 text-secondary-foreground active:bg-secondary'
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
        <div className="max-w-md mx-auto px-4 pt-4 pb-28 safe-bottom">
          {ridersLoading ? (
            <div className="py-12 text-center">
              <p className="text-[14px] text-muted-foreground">Loading...</p>
            </div>
          ) : riders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-[14px] text-muted-foreground">No riders found</p>
            </div>
          ) : filterRider === 'all' ? (
            /* "All" view: Quick Open cards + single row per non-favourite rider */
            <div className="space-y-4">
              {/* Quick Open Cards (favourite riders) */}
              {quickOpens.length > 0 && (
                <div className="space-y-2">
                  {quickOpens.map((item) => {
                    const rider = getRiderByName(item.riderName)
                    return (
                      <button
                        key={item.riderName}
                        onClick={() => handleQuickOpen(item.riderName)}
                        className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border/40 active:scale-[0.98] active:bg-muted/50 transition-all"
                      >
                        {rider?.photo ? (
                          <img
                            src={rider.photo}
                            alt={item.riderName}
                            className="h-10 w-10 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shrink-0">
                            <span className="text-[16px] font-semibold">
                              {item.riderName.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 text-left min-w-0">
                          <p className="text-[16px] font-medium truncate">{item.riderName}</p>
                          <p className="text-[13px] text-muted-foreground">Race • Settings</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground/40 shrink-0" />
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Non-favourite riders: single row each */}
              {nonFavouriteRiders.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-1 mb-2">
                    Other Riders
                  </p>
                  <div className="rounded-xl bg-card overflow-hidden border border-border/40">
                    {nonFavouriteRiders.map((rider, index) => (
                      <button
                        key={rider.id}
                        onClick={() => handleSelectBike(rider, 'Race')}
                        className={cn(
                          'w-full flex items-center px-4 min-h-[52px] active:bg-muted/50 transition-colors',
                          index > 0 && 'border-t border-border/30'
                        )}
                      >
                        <span className="flex-1 text-left text-[15px]">
                          {rider.name} — Race
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Single rider selected: show all bike kinds */
            <div>
              {getSelectedRider && (
                <>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-1 mb-2">
                    {getSelectedRider.name}'s Bikes
                  </p>
                  <div className="rounded-xl bg-card overflow-hidden border border-border/40">
                    {BIKE_KINDS.map((bikeKind, index) => {
                      const isLastOpened = lastOpened?.riderId === getSelectedRider.id && lastOpened?.bikeKind === bikeKind
                      return (
                        <button
                          key={bikeKind}
                          onClick={() => handleSelectBike(getSelectedRider, bikeKind)}
                          className={cn(
                            'w-full flex items-center px-4 min-h-[52px] active:bg-muted/50 transition-colors',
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
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
