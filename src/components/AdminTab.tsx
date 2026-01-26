import { useAuth } from '@/contexts/AuthContext'
import { ThemeToggle } from '@/components/ThemeToggle'

export function AdminTab() {
  const { allowedUser, signOut, user } = useAuth()

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 safe-top">
        <h1 className="text-[34px] font-bold tracking-tight">Admin</h1>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto scroll-container pb-24">
        {/* Account Section */}
        <div className="px-4 py-3">
          <p className="ios-section-header px-0 pb-2">Account</p>
          <div className="ios-card-group">
            <div className="ios-row">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground mr-3">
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
          </div>
        </div>

        {/* Appearance Section */}
        <div className="px-4 py-3">
          <p className="ios-section-header px-0 pb-2">Appearance</p>
          <div className="ios-card-group">
            <div className="ios-row">
              <span className="text-[17px]">Theme</span>
              <div className="ml-auto">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>

        {/* Actions Section */}
        <div className="px-4 py-3">
          <div className="ios-card-group">
            <button
              onClick={signOut}
              className="ios-row w-full justify-center"
            >
              <span className="text-[17px] text-destructive">Sign Out</span>
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className="px-4 py-6 text-center">
          <p className="text-[13px] text-muted-foreground">V3 Bike Manager</p>
          <p className="text-[13px] text-muted-foreground">Version 1.0.0</p>
        </div>
      </div>
    </div>
  )
}
