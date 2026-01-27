import { useAuth } from '@/contexts/AuthContext'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Surface } from '@/components/ui/surface'

export function AdminTab() {
  const { allowedUser, signOut, user } = useAuth()

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-4 pb-2 safe-top">
        <h1 className="text-[34px] font-bold tracking-tight">Admin</h1>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto scroll-container pb-24">
        {/* Account Section */}
        <div className="px-4 py-3">
          <p className="section-label px-1">Account</p>
          <Surface variant="grouped">
            <div className="ios-row">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-primary text-primary-foreground mr-3">
                <span className="text-[20px] font-semibold">
                  {allowedUser?.name?.charAt(0) || '?'}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-[17px] font-medium">{allowedUser?.name}</p>
                <p className="text-[15px] text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <div className="ios-separator" />
            <div className="ios-row">
              <span className="text-[17px]">Role</span>
              <span className="text-[17px] text-muted-foreground ml-auto capitalize">
                {allowedUser?.role}
              </span>
            </div>
          </Surface>
        </div>

        {/* Appearance Section */}
        <div className="px-4 py-3">
          <p className="section-label px-1">Appearance</p>
          <Surface variant="grouped">
            <div className="ios-row">
              <span className="text-[17px]">Theme</span>
              <div className="ml-auto">
                <ThemeToggle />
              </div>
            </div>
          </Surface>
        </div>

        {/* Actions Section */}
        <div className="px-4 py-3">
          <Surface variant="grouped">
            <button
              onClick={signOut}
              className="ios-row w-full justify-center"
            >
              <span className="text-[17px] text-destructive font-medium">Sign Out</span>
            </button>
          </Surface>
        </div>

        {/* App Info */}
        <div className="px-4 py-6 text-center">
          <p className="text-[13px] text-muted-foreground/60">V3 Bike Manager</p>
          <p className="text-[13px] text-muted-foreground/40">Version 1.0.0</p>
        </div>
      </div>
    </div>
  )
}
