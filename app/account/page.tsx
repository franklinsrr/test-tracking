import { requireAuth } from '@/lib/supabase/auth-helpers'
import { createClient } from '@/lib/supabase/server'
import { MyAccountClient } from './my-account-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function MyAccountPage() {
  // Ensure user is authenticated
  const user = await requireAuth()
  
  const supabase = await createClient()
  
  // Get user profile data
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <MyAccountClient 
      user={user}
      profile={profile}
    />
  )
}
