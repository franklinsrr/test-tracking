'use client'

import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { TimerModal } from '@/components/timer/timer-modal'
import { useSidebar } from '@/contexts/sidebar-context'
import { cn } from '@/lib/utils'

export default function DashboardContent({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebar()
  
  // Note: Data prefetching is now handled by DataPrefetchProvider
  // This component focuses solely on layout and UI

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <main className={cn(
        "pt-16 transition-all duration-300",
        isCollapsed ? "pl-16" : "pl-64"
      )}>
        <div className="p-6">
          {children}
        </div>
      </main>
      
      {/* Timer Modal */}
      <TimerModal />
    </div>
  )
}