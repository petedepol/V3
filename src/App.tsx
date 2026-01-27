import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { LoginScreen } from '@/components/LoginScreen'
import { AccessDenied } from '@/components/AccessDenied'
import { BottomTabs, type TabId } from '@/components/BottomTabs'
import { TodayTab } from '@/components/TodayTab'
import { BikesTab } from '@/components/BikesTab'
import { AdminTab } from '@/components/AdminTab'

function AppContent() {
  const { user, allowedUser, loading } = useAuth()
  const [activeTab, setActiveTab] = useState<TabId>('bikes')

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginScreen />
  }

  if (!allowedUser) {
    return <AccessDenied />
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <main className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'today' && <TodayTab />}
        {activeTab === 'bikes' && <BikesTab />}
        {activeTab === 'admin' && <AdminTab />}
      </main>
      <BottomTabs activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}

export default function App() {
  return <AppContent />
}
