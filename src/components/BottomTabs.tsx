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
    <nav className="bikes-tab-bar safe-bottom">
      <div className="flex items-center justify-around h-full">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'bikes-tab-item tap-target',
                isActive && 'bikes-tab-item-active'
              )}
            >
              <div className={cn(
                'bikes-tab-icon-wrapper',
                isActive && 'bikes-tab-icon-wrapper-active'
              )}>
                <Icon
                  className={cn(
                    'h-5 w-5 transition-all',
                    isActive ? 'text-primary' : 'text-muted-foreground/50'
                  )}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
              </div>
              <span className={cn(
                'bikes-tab-label',
                isActive ? 'text-primary font-semibold' : 'text-muted-foreground/50 font-medium'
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
