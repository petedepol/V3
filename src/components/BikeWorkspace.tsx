import { useState } from 'react'
import { useBikeMeasurements } from '@/hooks/useBikeMeasurements'
import { useLastOpened } from '@/hooks/useLastOpened'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  BIKE_KINDS,
  WORKSPACE_SUB_TABS,
  type BikeKind,
  type Rider,
  type WorkspaceSubTab,
} from '@/types'
import { ChevronLeft, ChevronDown, Check } from 'lucide-react'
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

  const handleSubTabChange = (newSubTab: WorkspaceSubTab) => {
    setSubTab(newSubTab)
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
    <div className="flex flex-col h-full overflow-hidden animate-fade-in">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-card safe-top border-b border-separator">
        {/* Navigation bar */}
        <div className="flex items-center h-11 px-1">
          <button
            onClick={onClose}
            className="flex items-center text-primary tap-target px-2"
          >
            <ChevronLeft className="h-6 w-6 -ml-1" />
            <span className="text-[17px]">Back</span>
          </button>
        </div>

        {/* Title bar */}
        <button
          className="flex items-center justify-between w-full px-4 py-3 active:bg-muted/50"
          onClick={() => setSwitcherOpen(true)}
        >
          <div className="text-left">
            <p className="text-[13px] text-muted-foreground">Editing</p>
            <p className="text-[20px] font-semibold">
              {rider.name} — {bikeKind}
            </p>
          </div>
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        </button>

        {/* Segmented control for sub-tabs */}
        <div className="px-4 pb-3">
          <div className="flex p-1 bg-secondary rounded-lg">
            {WORKSPACE_SUB_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleSubTabChange(tab.id)}
                className={cn(
                  'flex-1 py-2 text-[13px] font-medium rounded-md transition-all',
                  subTab === tab.id
                    ? 'bg-card shadow-sm text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto scroll-container pb-24">
        {subTab === 'settings' && (
          <SettingsContent
            measurements={measurements}
            loading={measurementsLoading}
          />
        )}
        {subTab === 'jig' && <PlaceholderContent title="Jig" />}
        {subTab === 'spec' && <PlaceholderContent title="Spec" />}
        {subTab === 'service' && <PlaceholderContent title="Service" />}
      </div>

      {/* Switcher Sheet */}
      <Sheet open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
          <div className="sheet-handle" />
          <SheetHeader className="px-4 pb-4">
            <SheetTitle className="text-[20px]">Switch Bike</SheetTitle>
          </SheetHeader>
          <ScrollArea className="h-[calc(100%-60px)] px-4">
            <div className="space-y-6 pb-8">
              {riders.map((r) => (
                <div key={r.id}>
                  <p className="ios-section-header px-0">{r.name}</p>
                  <div className="ios-card-group">
                    {BIKE_KINDS.map((bk, index) => {
                      const isSelected = r.id === rider.id && bk === bikeKind
                      return (
                        <button
                          key={bk}
                          onClick={() => handleSwitchBike(r, bk)}
                          className={cn(
                            'ios-row w-full',
                            index > 0 && 'border-t-0'
                          )}
                        >
                          <span className="flex-1 text-left text-[17px]">{bk}</span>
                          {isSelected && (
                            <Check className="h-5 w-5 text-primary" />
                          )}
                        </button>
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
      <div className="p-4">
        <div className="ios-card-group">
          <div className="ios-row justify-center py-8">
            <span className="text-[15px] text-muted-foreground">Loading settings...</span>
          </div>
        </div>
      </div>
    )
  }

  if (measurements.length === 0) {
    return (
      <div className="p-4">
        <div className="ios-card-group">
          <div className="ios-row flex-col py-8 gap-2">
            <span className="text-[17px] text-muted-foreground">No settings history</span>
            <span className="text-[15px] text-muted-foreground/70">
              Settings will appear here when recorded
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <p className="ios-section-header px-0">History</p>
      <div className="ios-card-group">
        {measurements.map((m, index) => (
          <div
            key={m.id}
            className={cn(
              'ios-row flex-col items-start gap-2',
              index > 0 && 'border-t-0'
            )}
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[15px] text-muted-foreground">
                {new Date(m.created_at).toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
            <pre className="text-[13px] text-muted-foreground overflow-auto w-full">
              {JSON.stringify(m.data, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  )
}

interface PlaceholderContentProps {
  title: string
}

function PlaceholderContent({ title }: PlaceholderContentProps) {
  return (
    <div className="p-4">
      <div className="ios-card-group">
        <div className="ios-row flex-col py-12 gap-4">
          <div className="h-14 w-14 rounded-full bg-secondary flex items-center justify-center">
            <span className="text-2xl font-semibold text-muted-foreground">
              {title.charAt(0)}
            </span>
          </div>
          <span className="text-[17px] text-muted-foreground">
            {title} coming soon
          </span>
        </div>
      </div>
    </div>
  )
}
