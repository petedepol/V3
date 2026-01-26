import { useState } from 'react'
import { useBikeMeasurements } from '@/hooks/useBikeMeasurements'
import { useLastOpened } from '@/hooks/useLastOpened'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  BIKE_KINDS,
  WORKSPACE_SUB_TABS,
  type BikeKind,
  type Rider,
  type WorkspaceSubTab,
} from '@/types'
import { ArrowLeft, ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BikeWorkspaceProps {
  rider: Rider
  bikeKind: BikeKind
  initialSubTab?: string
  riders: Rider[]
  onClose: () => void
  onSwitchBike: (rider: Rider, bikeKind: BikeKind, subTab: string) => void
}

export function BikeWorkspace({
  rider,
  bikeKind,
  initialSubTab = 'settings',
  riders,
  onClose,
  onSwitchBike,
}: BikeWorkspaceProps) {
  const [subTab, setSubTab] = useState<WorkspaceSubTab>(
    (initialSubTab as WorkspaceSubTab) || 'settings'
  )
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const { saveLastOpened } = useLastOpened()

  const { measurements, loading: measurementsLoading } = useBikeMeasurements({
    riderId: rider.id,
    bikeKind,
    type: 'settings_mtb',
  })

  const handleSubTabChange = (newSubTab: string) => {
    setSubTab(newSubTab as WorkspaceSubTab)
    saveLastOpened({
      riderId: rider.id,
      riderName: rider.name,
      bikeKind,
      subTab: newSubTab,
    })
  }

  const handleSwitchBike = (newRider: Rider, newBikeKind: BikeKind) => {
    setSwitcherOpen(false)
    onSwitchBike(newRider, newBikeKind, subTab)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-background border-b safe-top">
        <div className="flex items-center gap-2 p-4">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <button
            className="flex-1 flex items-center justify-between text-left"
            onClick={() => setSwitcherOpen(true)}
          >
            <div>
              <p className="text-sm text-muted-foreground">Editing</p>
              <p className="font-semibold">
                {rider.name} — {bikeKind}
              </p>
            </div>
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Sub-tabs */}
        <Tabs value={subTab} onValueChange={handleSubTabChange} className="px-4 pb-2">
          <TabsList className="w-full">
            {WORKSPACE_SUB_TABS.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="flex-1">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto pb-20">
        <Tabs value={subTab} className="h-full">
          <TabsContent value="settings" className="m-0 p-4">
            <SettingsContent
              measurements={measurements}
              loading={measurementsLoading}
            />
          </TabsContent>
          <TabsContent value="jig" className="m-0 p-4">
            <PlaceholderContent title="Jig" />
          </TabsContent>
          <TabsContent value="spec" className="m-0 p-4">
            <PlaceholderContent title="Spec" />
          </TabsContent>
          <TabsContent value="service" className="m-0 p-4">
            <PlaceholderContent title="Service" />
          </TabsContent>
        </Tabs>
      </div>

      {/* Switcher Sheet */}
      <Sheet open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader>
            <SheetTitle>Switch Bike</SheetTitle>
            <SheetDescription>Select a rider and bike type</SheetDescription>
          </SheetHeader>
          <ScrollArea className="h-full mt-4 -mx-6 px-6">
            <div className="space-y-4 pb-8">
              {riders.map((r) => (
                <div key={r.id} className="space-y-2">
                  <p className="font-medium text-sm">{r.name}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {BIKE_KINDS.map((bk) => {
                      const isSelected = r.id === rider.id && bk === bikeKind
                      return (
                        <Button
                          key={bk}
                          variant={isSelected ? 'default' : 'outline'}
                          size="sm"
                          className="justify-start"
                          onClick={() => handleSwitchBike(r, bk)}
                        >
                          {isSelected && <Check className="mr-1 h-3 w-3" />}
                          {bk}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}

interface SettingsContentProps {
  measurements: { id: string; data: Record<string, unknown>; created_at: string }[]
  loading: boolean
}

function SettingsContent({ measurements, loading }: SettingsContentProps) {
  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Loading settings...
      </div>
    )
  }

  if (measurements.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-2">No settings history found</p>
        <p className="text-sm text-muted-foreground">
          Settings will appear here when measurements are recorded.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Settings History</h3>
      {measurements.map((m) => (
        <div key={m.id} className="p-4 rounded-lg border bg-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              {new Date(m.created_at).toLocaleDateString()}
            </span>
          </div>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(m.data, null, 2)}
          </pre>
        </div>
      ))}
    </div>
  )
}

interface PlaceholderContentProps {
  title: string
}

function PlaceholderContent({ title }: PlaceholderContentProps) {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center py-12',
      'text-center'
    )}>
      <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <span className="text-2xl font-bold text-muted-foreground">
          {title.charAt(0)}
        </span>
      </div>
      <p className="text-muted-foreground">{title} content coming soon</p>
    </div>
  )
}
