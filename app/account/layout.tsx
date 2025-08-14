import { requireAuth } from '@/lib/supabase/auth-helpers'
import { AccountHeader } from '@/components/account/account-header'
import { TimerProvider } from '@/contexts/timer-context'
import { RealtimeProvider } from '@/contexts/realtime-context'
import { createClient } from '@/lib/supabase/server'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function AccountLayout({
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
          {/* Account Header with TimeFlows logo and user avatar */}
          <AccountHeader />
          
          {/* Main Content with header spacing */}
          <main className="pt-16">
            {children}
          </main>
        </div>
      </TimerProvider>
    </RealtimeProvider>
  )
}
