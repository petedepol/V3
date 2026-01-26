import { Calendar, Bike, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

export type TabId = 'today' | 'bikes' | 'admin'

interface BottomTabsProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

const tabs: { id: TabId; label: string; icon: typeof Calendar }[] = [
  { id: 'today', label: 'Today', icon: Calendar },
  { id: 'bikes', label: 'Bikes', icon: Bike },
  { id: 'admin', label: 'Admin', icon: Settings },
]

export function BottomTabs({ activeTab, onTabChange }: BottomTabsProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 tab-bar safe-bottom">
      <div className="flex items-center justify-around pt-2 pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'flex flex-col items-center justify-center flex-1 py-1 gap-0.5',
                'tap-target transition-colors active:opacity-60',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              <Icon
                className={cn(
                  'h-6 w-6 transition-transform',
                  isActive && 'scale-105'
                )}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <span className={cn(
                'text-[10px]',
                isActive ? 'font-semibold' : 'font-medium'
              )}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
