import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import BillingClient from './billing-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function BillingPage() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user's profile with organization
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(`
      role,
      organization:organizations!profiles_organization_id_fkey (
        id,
        name,
        subscription_status,
        subscription_plan,
        subscription_end_date
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization) {
    redirect('/dashboard/organizations')
  }

  // Check permissions
  if (profile.role !== 'owner' && profile.role !== 'admin') {
    redirect('/dashboard/organizations')
  }

  return (
    <BillingClient 
      user={user}
      profile={profile}
      organization={profile.organization}
    />
  )
}