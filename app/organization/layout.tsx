import { requireAuth } from '@/lib/supabase/auth-helpers'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { TimerProvider } from '@/contexts/timer-context'
import { TimerModal } from '@/components/timer/timer-modal'
import { RealtimeProvider } from '@/contexts/realtime-context'
import { createClient } from '@/lib/supabase/server'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function OrganizationLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Ensure user is authenticated
  const user = await requireAuth()
  
  const supabase = await createClient()
  
  // Get user's team if they have one (simplified for now)
  const teamId: string | undefined = undefined // TODO: Implement team functionality when team_members table is available

  return (
    <RealtimeProvider user={user} teamId={teamId}>
      <TimerProvider>
        <div className="min-h-screen bg-gray-50">
          {/* Sidebar */}
          <Sidebar />
          
          {/* Header */}
          <Header />
          
          {/* Main Content */}
          <main className="pl-64 pt-16">
            <div className="p-6">
              {children}
            </div>
          </main>
          
          {/* Timer Modal */}
          <TimerModal />
        </div>
      </TimerProvider>
    </RealtimeProvider>
  )
}
