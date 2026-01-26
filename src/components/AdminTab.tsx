import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ThemeToggle'
import { LogOut, User } from 'lucide-react'

export function AdminTab() {
  const { allowedUser, signOut, user } = useAuth()

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin</h1>
        <ThemeToggle />
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-muted/50 border">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{allowedUser?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">Role: </span>
            <span className="font-medium capitalize">{allowedUser?.role}</span>
          </div>
        </div>

        <Button
          onClick={signOut}
          variant="outline"
          className="w-full"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  )
}
