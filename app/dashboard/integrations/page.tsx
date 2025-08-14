import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import IntegrationsClient from './integrations-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function IntegrationsPage() {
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
      id,
      role,
      organization_id,
      organization:organizations!profiles_organization_id_fkey (
        id,
        name
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization) {
    redirect('/onboarding')
  }

  // Get existing integrations for the organization
  const { data: integrations } = await supabase
    .from('integrations')
    .select('*')
    .eq('organization_id', profile.organization_id)

  return (
    <IntegrationsClient 
      user={user}
      profile={profile}
      organization={profile.organization}
      integrations={integrations || []}
    />
  )
}
