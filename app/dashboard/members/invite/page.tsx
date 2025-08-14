import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { InviteForm } from './invite-form'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Invite Team Members - TimeFlows',
  description: 'Invite new members to join your organization',
}

async function checkPermissions() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect('/auth/login')
  }

  // Get user's profile with organization and role
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('organization_id, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile || !profile.organization_id) {
    redirect('/onboarding')
  }

  // Check permissions - only owners and admins can invite members
  if (profile.role !== 'owner' && profile.role !== 'admin') {
    redirect('/dashboard/members')
  }

  return {
    organizationId: profile.organization_id,
    userRole: profile.role
  }
}

export default async function InviteMembersPage() {
  const { organizationId } = await checkPermissions()
  
  return (
    <div className="max-w-4xl mx-auto py-8">
      <InviteForm organizationId={organizationId} />
    </div>
  )
}
