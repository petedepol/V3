import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRiders } from '@/hooks/useRiders'
import { useLastOpened } from '@/hooks/useLastOpened'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { BikeWorkspace } from '@/components/BikeWorkspace'
import { Badge } from '@/components/ui/badge'
import { SectionHeader } from '@/components/ui/section-header'
import { BIKE_KINDS, MECHANIC_QUICK_OPENS, type BikeKind, type Rider } from '@/types'
import { ChevronRight, Bike, Star, Clock } from 'lucide-react'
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
  const [showOtherBikes, setShowOtherBikes] = useState(false)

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
    <div className="bikes-landing flex flex-col h-full">
      {/* Header with gradient background */}
      <div className="shrink-0 safe-top bikes-header">
        <div className="max-w-md mx-auto px-5 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] font-medium text-primary/60 uppercase tracking-wider">Mechanic Tools</p>
              <h1 className="text-[32px] font-bold tracking-tight text-foreground">Bikes</h1>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-card shadow-sm flex items-center justify-center">
              <Bike className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>

        {/* Rider Filter Chips */}
        <div className="bikes-chips-container">
          <div className="max-w-md mx-auto">
            <ScrollArea className="w-full whitespace-nowrap px-5">
              <div className="flex gap-2 py-3">
                <button
                  onClick={() => setFilterRider('all')}
                  className={cn(
                    'bikes-chip',
                    filterRider === 'all' ? 'bikes-chip-active' : 'bikes-chip-inactive'
                  )}
                >
                  All Riders
                </button>
                {riders.map((rider) => (
                  <button
                    key={rider.id}
                    onClick={() => setFilterRider(rider.id)}
                    className={cn(
                      'bikes-chip',
                      filterRider === rider.id ? 'bikes-chip-active' : 'bikes-chip-inactive'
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
      <div className="flex-1 overflow-auto scroll-container bikes-content">
        <div className="max-w-md mx-auto px-5 pt-5 pb-32 safe-bottom">
          {ridersLoading ? (
            <div className="py-16 text-center">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3 animate-pulse">
                <Bike className="h-5 w-5 text-primary/60" />
              </div>
              <p className="text-[14px] text-muted-foreground/60">Loading riders...</p>
            </div>
          ) : riders.length === 0 ? (
            <div className="py-16 text-center">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                <Bike className="h-6 w-6 text-muted-foreground/40" />
              </div>
              <p className="text-[15px] text-muted-foreground/60">No riders found</p>
            </div>
          ) : filterRider === 'all' ? (
            /* "All" view: Quick Open cards + other riders */
            <div className="space-y-6">
              {/* Quick Open Cards (favourite riders) */}
              {quickOpens.length > 0 && (
                <div>
                  <SectionHeader
                    title="Quick Open"
                    icon={<Star className="h-4 w-4 fill-primary/30" />}
                  />
                  <div className="space-y-3">
                    {quickOpens.map((item, index) => {
                      const rider = getRiderByName(item.riderName)
                      return (
                        <button
                          key={item.riderName}
                          onClick={() => handleQuickOpen(item.riderName)}
                          className="bikes-card bikes-card-featured group w-full text-left"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <div className="flex items-center gap-4">
                            {rider?.photo ? (
                              <img
                                src={rider.photo}
                                alt={item.riderName}
                                className="h-14 w-14 rounded-2xl object-cover shrink-0 ring-2 ring-primary/10"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/80 to-primary text-primary-foreground shrink-0 shadow-sm">
                                <span className="text-[20px] font-bold">
                                  {item.riderName.charAt(0)}
                                </span>
                              </div>
                            )}
                            <div className="flex-1 text-left min-w-0">
                              <p className="text-[18px] font-semibold text-foreground truncate">{item.riderName}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <Badge variant="accent">Race Bike</Badge>
                                <span className="text-[13px] text-muted-foreground/50">Settings</span>
                              </div>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center group-active:bg-primary/10 transition-colors">
                              <ChevronRight className="h-5 w-5 text-primary/70" />
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Non-favourite riders */}
              {nonFavouriteRiders.length > 0 && (
                <div>
                  <SectionHeader
                    title="Other Riders"
                    icon={<Clock className="h-4 w-4" />}
                  />
                  <div className="bikes-card-list">
                    {nonFavouriteRiders.map((rider, index) => (
                      <button
                        key={rider.id}
                        onClick={() => handleSelectBike(rider, 'Race')}
                        className={cn(
                          'bikes-list-row group',
                          index > 0 && 'bikes-list-row-border'
                        )}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {rider.photo ? (
                            <img
                              src={rider.photo}
                              alt={rider.name}
                              className="h-9 w-9 rounded-xl object-cover shrink-0"
                            />
                          ) : (
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-muted to-muted/80 flex items-center justify-center shrink-0">
                              <span className="text-[14px] font-semibold text-muted-foreground">
                                {rider.name.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <span className="text-[15px] font-medium text-foreground truncate block">
                              {rider.name}
                            </span>
                            <span className="text-[12px] text-muted-foreground/50">Race Bike</span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-active:text-muted-foreground/50 transition-colors shrink-0" />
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
                  {/* Rider header card */}
                  <div className="bikes-card p-5 mb-5">
                    <div className="flex items-center gap-4">
                      {getSelectedRider.photo ? (
                        <img
                          src={getSelectedRider.photo}
                          alt={getSelectedRider.name}
                          className="h-16 w-16 rounded-2xl object-cover ring-2 ring-primary/10"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center">
                          <span className="text-[24px] font-bold text-primary-foreground">
                            {getSelectedRider.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="text-[20px] font-bold text-foreground">{getSelectedRider.name}</p>
                        <p className="text-[13px] text-muted-foreground/50">{BIKE_KINDS.length} bikes available</p>
                      </div>
                    </div>
                  </div>

                  {/* Bike selection */}
                  <SectionHeader
                    title="Select Bike"
                    icon={<Bike className="h-4 w-4" />}
                  />

                  {/* Race bike - always visible, featured */}
                  <button
                    onClick={() => handleSelectBike(getSelectedRider, 'Race')}
                    className="bikes-card bikes-card-featured group mb-3 w-full text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center shadow-sm">
                        <Bike className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-[17px] font-semibold text-foreground">Race</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="accent">Primary</Badge>
                          {lastOpened?.riderId === getSelectedRider.id && lastOpened?.bikeKind === 'Race' && (
                            <span className="text-[12px] text-primary font-medium">Recently opened</span>
                          )}
                        </div>
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center group-active:bg-primary/10 transition-colors">
                        <ChevronRight className="h-5 w-5 text-primary/70" />
                      </div>
                    </div>
                  </button>

                  {/* Other bikes - collapsible */}
                  {BIKE_KINDS.filter(k => k !== 'Race').length > 0 && (
                    <div>
                      <button
                        onClick={() => setShowOtherBikes(!showOtherBikes)}
                        className="w-full flex items-center justify-between px-1 py-2 mb-2"
                      >
                        <span className="text-[12px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
                          Other Bikes ({BIKE_KINDS.length - 1})
                        </span>
                        <ChevronRight className={cn(
                          'h-4 w-4 text-muted-foreground/30 transition-transform',
                          showOtherBikes && 'rotate-90'
                        )} />
                      </button>

                      {showOtherBikes && (
                        <div className="bikes-card-list animate-fade-in">
                          {BIKE_KINDS.filter(k => k !== 'Race').map((bikeKind, index) => {
                            const isLastOpened = lastOpened?.riderId === getSelectedRider.id && lastOpened?.bikeKind === bikeKind
                            return (
                              <button
                                key={bikeKind}
                                onClick={() => handleSelectBike(getSelectedRider, bikeKind)}
                                className={cn(
                                  'bikes-list-row group',
                                  index > 0 && 'bikes-list-row-border'
                                )}
                              >
                                <div className="flex items-center gap-3 flex-1">
                                  <div className="h-9 w-9 rounded-xl bg-muted flex items-center justify-center">
                                    <Bike className="h-4 w-4 text-muted-foreground/50" />
                                  </div>
                                  <span className="text-[15px] font-medium text-foreground/80">{bikeKind}</span>
                                </div>
                                {isLastOpened && (
                                  <span className="text-[11px] text-primary font-medium mr-2">Recent</span>
                                )}
                                <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-active:text-muted-foreground/50 transition-colors" />
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
