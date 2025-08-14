import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OrganizationClient } from './organization-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function OrganizationPage() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user's profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, organization_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization_id) {
    redirect('/dashboard')
  }

  // Get organization data
  const { data: organization, error: orgError } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', profile.organization_id)
    .single()

  if (orgError || !organization) {
    redirect('/dashboard')
  }

  return (
    <OrganizationClient 
      user={user}
      profile={profile}
      organization={organization}
    />
  )
}