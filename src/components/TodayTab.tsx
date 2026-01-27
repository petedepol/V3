import { useAuth } from '@/contexts/AuthContext'
import { Surface } from '@/components/ui/surface'
import { Calendar, Clock, Wrench } from 'lucide-react'

export function TodayTab() {
  const { allowedUser } = useAuth()
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-4 pb-2 safe-top">
        <p className="text-[13px] text-muted-foreground/60 uppercase tracking-wide">
          {today}
        </p>
        <h1 className="text-[34px] font-bold tracking-tight">Today</h1>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto scroll-container pb-24">
        {/* Greeting */}
        <div className="px-4 py-3">
          <Surface className="p-5">
            <p className="text-[20px] font-semibold">
              Welcome back, {allowedUser?.name || 'User'}
            </p>
            <p className="text-[15px] text-muted-foreground mt-1">
              Here's your overview for today.
            </p>
          </Surface>
        </div>

        {/* Quick Stats */}
        <div className="px-4 py-3">
          <p className="section-label px-1">Overview</p>
          <div className="grid grid-cols-2 gap-3">
            <Surface className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Wrench className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-[28px] font-bold">0</p>
              <p className="text-[13px] text-muted-foreground/60">Bikes in progress</p>
            </Surface>
            <Surface className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-[28px] font-bold">0</p>
              <p className="text-[13px] text-muted-foreground/60">Pending tasks</p>
            </Surface>
          </div>
        </div>

        {/* Schedule placeholder */}
        <div className="px-4 py-3">
          <p className="section-label px-1">Schedule</p>
          <Surface variant="grouped">
            <div className="ios-row flex-col py-8 gap-3">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <Calendar className="h-6 w-6 text-muted-foreground/40" />
              </div>
              <span className="text-[17px] text-muted-foreground/60">No events today</span>
              <span className="text-[15px] text-muted-foreground/40">
                Your schedule will appear here
              </span>
            </div>
          </Surface>
        </div>
      </div>
    </div>
  )
}
