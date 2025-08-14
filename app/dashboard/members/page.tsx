import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MembersClient } from './members-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Team Members - TimeFlows',
  description: 'Manage and invite team members to your organization',
}

async function getTeamMembers() {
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

  // Get organization name
  const { data: organization } = await supabase
    .from('organizations')
    .select('name')
    .eq('id', profile.organization_id)
    .single()

  // Check permissions - only owners and admins can view members
  if (profile.role !== 'owner' && profile.role !== 'admin') {
    return { 
      error: 'insufficient_permissions',
      members: [],
      invitations: [],
      currentUserRole: profile.role,
      organizationId: profile.organization_id,
      organizationName: organization?.name || 'Your Organization'
    }
  }

  // Get all members of the organization
  const { data: members, error: membersError } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, created_at, avatar_url')
    .eq('organization_id', profile.organization_id)
    .order('created_at', { ascending: false })

  if (membersError) {
    console.error('Error fetching members:', membersError)
  }

  // Get pending invitations
  const { data: invitations, error: invitationsError } = await supabase
    .from('invitations')
    .select('id, email, role, created_at, expires_at, token')
    .eq('organization_id', profile.organization_id)
    .order('created_at', { ascending: false })

  if (invitationsError) {
    console.error('Error fetching invitations:', invitationsError)
  }

  return {
    error: null,
    members: members || [],
    invitations: invitations || [],
    currentUserRole: profile.role,
    organizationId: profile.organization_id,
    organizationName: organization?.name || 'Your Organization'
  }
}

export default async function MembersPage() {
  const data = await getTeamMembers()
  
  return <MembersClient initialData={data} />
}
