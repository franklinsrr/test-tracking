import { requireAuth } from '@/lib/supabase/auth-helpers'
import { SidebarProvider } from '@/contexts/sidebar-context'
import { TimerProvider } from '@/contexts/timer-context'
import { RealtimeProvider } from '@/contexts/realtime-context'
import { DataPrefetchProvider } from '@/lib/providers/data-prefetch-provider'
import { createClient } from '@/lib/supabase/server'
import DashboardContent from './dashboard-content'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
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
      <DataPrefetchProvider>
        <TimerProvider>
          <SidebarProvider>
            <DashboardContent>
              {children}
            </DashboardContent>
          </SidebarProvider>
        </TimerProvider>
      </DataPrefetchProvider>
    </RealtimeProvider>
  )
}
