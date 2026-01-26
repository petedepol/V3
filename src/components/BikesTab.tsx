import { useState, useMemo } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRiders } from '@/hooks/useRiders'
import { useLastOpened } from '@/hooks/useLastOpened'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { BikeWorkspace } from '@/components/BikeWorkspace'
import { BIKE_KINDS, MECHANIC_QUICK_OPENS, type BikeKind, type Rider } from '@/types'
import { Bike, ChevronRight, History } from 'lucide-react'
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
    <div className="p-4 pb-20">
      <h1 className="text-2xl font-bold mb-4">Bikes</h1>

      {/* Quick Open Cards */}
      <div className="mb-6">
        <h2 className="text-sm font-medium text-muted-foreground mb-3">Quick Open</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickOpens ? (
            quickOpens.map((item) => (
              <Card
                key={item.riderName}
                className="cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => handleQuickOpen(item.riderName)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <Bike className="h-4 w-4 text-primary" />
                    </div>
                    <span className="font-medium">{item.riderName}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            ))
          ) : lastOpened ? (
            <Card
              className="col-span-2 cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={handleContinueLast}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <History className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <span className="font-medium">Continue last bike</span>
                    <p className="text-sm text-muted-foreground">
                      {lastOpened.riderName} — {lastOpened.bikeKind}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          ) : (
            <div className="col-span-2 p-4 text-center text-sm text-muted-foreground border rounded-lg border-dashed">
              No quick access configured for your account
            </div>
          )}
        </div>
      </div>

      {/* Rider Filter Chips */}
      <div className="mb-4">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2 pb-2">
            <Button
              variant={filterRider === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterRider('all')}
              className="rounded-full"
            >
              All
            </Button>
            {riders.map((rider) => (
              <Button
                key={rider.id}
                variant={filterRider === rider.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterRider(rider.id)}
                className="rounded-full"
              >
                {rider.name}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      {/* Bike List */}
      {ridersLoading ? (
        <div className="text-center py-8 text-muted-foreground">Loading riders...</div>
      ) : filteredRiders.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">No riders found</div>
      ) : (
        <div className="space-y-4">
          {filteredRiders.map((rider) => (
            <Card key={rider.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{rider.name}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-2">
                  {BIKE_KINDS.map((bikeKind) => (
                    <Button
                      key={bikeKind}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectBike(rider, bikeKind)}
                      className={cn(
                        'transition-colors',
                        lastOpened?.riderId === rider.id && lastOpened?.bikeKind === bikeKind
                          ? 'border-primary'
                          : ''
                      )}
                    >
                      {bikeKind}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
