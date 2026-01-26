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
      {/* Header */}
      <div className="px-4 pt-4 pb-2 safe-top">
        <h1 className="text-[34px] font-bold tracking-tight">Bikes</h1>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto scroll-container pb-24">
        {/* Quick Open Section */}
        <div className="px-4 py-3">
          <p className="ios-section-header px-0 pb-2">Quick Open</p>
          <div className="ios-card-group">
            {quickOpens ? (
              quickOpens.map((item, index) => (
                <button
                  key={item.riderName}
                  onClick={() => handleQuickOpen(item.riderName)}
                  className={cn(
                    'ios-row w-full',
                    index > 0 && 'border-t-0'
                  )}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 mr-3">
                    <span className="text-[15px] font-semibold text-primary">
                      {item.riderName.charAt(0)}
                    </span>
                  </div>
                  <span className="flex-1 text-left text-[17px]">{item.riderName}</span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground/50" />
                </button>
              ))
            ) : lastOpened ? (
              <button
                onClick={handleContinueLast}
                className="ios-row w-full"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 mr-3">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 text-left">
                  <span className="text-[17px]">Continue last bike</span>
                  <p className="text-[15px] text-muted-foreground">
                    {lastOpened.riderName} — {lastOpened.bikeKind}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground/50" />
              </button>
            ) : (
              <div className="ios-row justify-center">
                <span className="text-[15px] text-muted-foreground">
                  No quick access configured
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Rider Filter Chips */}
        <div className="px-4 py-2">
          <ScrollArea className="w-full whitespace-nowrap -mx-4 px-4">
            <div className="flex gap-2 py-1">
              <button
                onClick={() => setFilterRider('all')}
                className={cn(
                  'ios-chip',
                  filterRider === 'all' ? 'ios-chip-active' : 'ios-chip-inactive'
                )}
              >
                All
              </button>
              {riders.map((rider) => (
                <button
                  key={rider.id}
                  onClick={() => setFilterRider(rider.id)}
                  className={cn(
                    'ios-chip',
                    filterRider === rider.id ? 'ios-chip-active' : 'ios-chip-inactive'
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
        <div className="px-4 py-2">
          {ridersLoading ? (
            <div className="ios-card-group">
              <div className="ios-row justify-center py-8">
                <span className="text-[15px] text-muted-foreground">Loading riders...</span>
              </div>
            </div>
          ) : filteredRiders.length === 0 ? (
            <div className="ios-card-group">
              <div className="ios-row justify-center py-8">
                <span className="text-[15px] text-muted-foreground">No riders found</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRiders.map((rider) => (
                <div key={rider.id}>
                  <p className="ios-section-header px-0">{rider.name}</p>
                  <div className="ios-card-group">
                    {BIKE_KINDS.map((bikeKind, index) => {
                      const isLastOpened = lastOpened?.riderId === rider.id && lastOpened?.bikeKind === bikeKind
                      return (
                        <button
                          key={bikeKind}
                          onClick={() => handleSelectBike(rider, bikeKind)}
                          className={cn(
                            'ios-row w-full',
                            index > 0 && 'border-t-0'
                          )}
                        >
                          <span className="flex-1 text-left text-[17px]">{bikeKind}</span>
                          {isLastOpened && (
                            <span className="text-[13px] text-primary mr-2">Recent</span>
                          )}
                          <ChevronRight className="h-5 w-5 text-muted-foreground/50" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
