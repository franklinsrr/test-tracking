'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

interface InviteMemberData {
  email: string
  role: 'admin' | 'member' | 'viewer'
}

export async function inviteTeamMembers(members: InviteMemberData[]) {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get user's profile to validate permissions
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { error: 'User profile not found' }
    }

    if (!profile.organization_id) {
      return { error: 'No organization associated with user' }
    }

    // Validate user is owner or admin
    if (profile.role !== 'owner' && profile.role !== 'admin') {
      return { error: 'Only owners and admins can invite team members' }
    }

    // Check for duplicate emails in the request
    const uniqueEmails = new Set(members.map(m => m.email.toLowerCase()))
    if (uniqueEmails.size !== members.length) {
      return { error: 'Duplicate email addresses found' }
    }

    // Check if any of the emails are already members
    const { data: existingMembers } = await supabase
      .from('profiles')
      .select('email')
      .eq('organization_id', profile.organization_id)
      .in('email', Array.from(uniqueEmails))

    if (existingMembers && existingMembers.length > 0) {
      const existingEmails = existingMembers.map(m => m.email).join(', ')
      return { error: `These users are already members: ${existingEmails}` }
    }

    // Check for existing pending invitations
    const { data: existingInvites } = await supabase
      .from('invitations')
      .select('email')
      .eq('organization_id', profile.organization_id)
      .in('email', Array.from(uniqueEmails))

    if (existingInvites && existingInvites.length > 0) {
      const existingEmails = existingInvites.map(i => i.email).join(', ')
      return { error: `Pending invitations already exist for: ${existingEmails}` }
    }

    // Create invitations with proper structure
    const invitationData = members.map(member => ({
      organization_id: profile.organization_id,
      email: member.email.toLowerCase(),
      role: member.role,
      invited_by: user.id,
      token: crypto.randomUUID(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
    }))

    const { data: createdInvitations, error: inviteError } = await supabase
      .from('invitations')
      .insert(invitationData)
      .select()

    if (inviteError) {
      console.error('Error creating invitations:', inviteError)
      return { error: 'Failed to create invitations' }
    }

    // TODO: Send invitation emails (to be implemented later)

    revalidatePath('/dashboard/members')
    return createdInvitations || []
  } catch (error) {
    console.error('Unexpected error inviting team members:', error)
    return { error: 'An unexpected error occurred' }
  }
}

export async function removeTeamMember(memberId: string) {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { success: false, error: 'Authentication required' }
    }

    // Get user's profile to validate permissions
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { success: false, error: 'User profile not found' }
    }

    // Only owners and admins can remove members
    if (profile.role !== 'owner' && profile.role !== 'admin') {
      return { success: false, error: 'Insufficient permissions' }
    }

    // Get the member to be removed
    const { data: memberToRemove, error: memberError } = await supabase
      .from('profiles')
      .select('role, organization_id')
      .eq('id', memberId)
      .single()

    if (memberError || !memberToRemove) {
      return { success: false, error: 'Member not found' }
    }

    // Verify the member belongs to the same organization
    if (memberToRemove.organization_id !== profile.organization_id) {
      return { success: false, error: 'Member not found in your organization' }
    }

    // Prevent removing the owner
    if (memberToRemove.role === 'owner') {
      return { success: false, error: 'Cannot remove the organization owner' }
    }

    // Prevent admins from removing other admins
    if (profile.role === 'admin' && memberToRemove.role === 'admin') {
      return { success: false, error: 'Admins cannot remove other admins' }
    }

    // Soft delete the member by clearing their organization association
    const { error: removeError } = await supabase
      .from('profiles')
      .update({ 
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', memberId)

    if (removeError) {
      console.error('Error removing member:', removeError)
      return { success: false, error: 'Failed to remove member' }
    }

    revalidatePath('/dashboard/members')
    return { success: true }
  } catch (error) {
    console.error('Unexpected error removing team member:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function cancelInvitation(invitationId: string) {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { success: false, error: 'Authentication required' }
    }

    // Get user's profile to validate permissions
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { success: false, error: 'User profile not found' }
    }

    // Only owners and admins can cancel invitations
    if (profile.role !== 'owner' && profile.role !== 'admin') {
      return { success: false, error: 'Insufficient permissions' }
    }

    // Delete the invitation
    const { error: cancelError } = await supabase
      .from('invitations')
      .delete()
      .eq('id', invitationId)
      .eq('organization_id', profile.organization_id)

    if (cancelError) {
      console.error('Error cancelling invitation:', cancelError)
      return { success: false, error: 'Failed to cancel invitation' }
    }

    revalidatePath('/dashboard/members')
    return { success: true }
  } catch (error) {
    console.error('Unexpected error cancelling invitation:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}
