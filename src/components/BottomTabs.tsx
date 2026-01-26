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
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background border-t safe-bottom">
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
