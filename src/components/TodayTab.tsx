import { useAuth } from '@/contexts/AuthContext'

export function TodayTab() {
  const { allowedUser } = useAuth()

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Today</h1>
      <p className="text-muted-foreground">
        Welcome back, {allowedUser?.name || 'User'}!
      </p>
      <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
        <p className="text-sm text-muted-foreground">
          Today's schedule and tasks will appear here.
        </p>
      </div>
    </div>
  )
}
