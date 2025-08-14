'use server'

import { createClient } from '@/lib/supabase/server'
import { Database } from '@/lib/database.types'

type Profile = Database['public']['Tables']['profiles']['Row']
type Invitation = Database['public']['Tables']['invitations']['Row']

interface TeamMember {
  id: string
  email: string
  full_name: string | null
  role: string
  avatar_url: string | null
  created_at: string
  is_active?: boolean
  type: 'member'
}

interface TeamInvitation {
  id: string
  email: string
  role: string
  created_at: string
  expires_at: string
  token: string
  type: 'invitation'
}

type TeamMemberOrInvitation = TeamMember | TeamInvitation

/**
 * Invites a team member to the organization
 */
export async function inviteTeamMember(
  email: string, 
  role: 'admin' | 'member' | 'viewer'
) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get current user's profile with role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { error: 'User profile not found' }
    }

    if (!profile.organization_id) {
      return { error: 'No organization found' }
    }

    // Verify current user is admin or owner (not member or viewer)
    if (profile.role !== 'admin' && profile.role !== 'owner') {
      return { error: 'Insufficient permissions. Only admins and owners can invite team members.' }
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim()

    // Check if email already exists in organization
    const { data: existingMember } = await supabase
      .from('profiles')
      .select('id')
      .eq('organization_id', profile.organization_id)
      .eq('email', normalizedEmail)
      .single()

    if (existingMember) {
      return { error: 'This user is already a member of your organization' }
    }

    // Check if invitation already sent
    const { data: existingInvitation } = await supabase
      .from('invitations')
      .select('id, expires_at')
      .eq('organization_id', profile.organization_id)
      .eq('email', normalizedEmail)
      .gte('expires_at', new Date().toISOString())
      .single()

    if (existingInvitation) {
      return { error: 'An active invitation has already been sent to this email' }
    }

    // Create invitation record
    const { data: invitation, error: inviteError } = await supabase
      .from('invitations')
      .insert({
        organization_id: profile.organization_id,
        email: normalizedEmail,
        role: role,
        invited_by: user.id,
        token: crypto.randomUUID(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
      })
      .select()
      .single()

    if (inviteError) {
      console.error('Error creating invitation:', inviteError)
      return { error: 'Failed to create invitation' }
    }

    // TODO: Send invitation email

    return { success: true, invitation }
  } catch (error) {
    console.error('Unexpected error in inviteTeamMember:', error)
    return { error: 'An unexpected error occurred' }
  }
}

/**
 * Gets all team members and pending invitations for the organization
 */
export async function getTeamMembers(): Promise<TeamMemberOrInvitation[]> {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return []
    }

    // Get current user's organization_id
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.organization_id) {
      return []
    }

    // Fetch all profiles where organization_id matches
    const { data: members, error: membersError } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, avatar_url, created_at')
      .eq('organization_id', profile.organization_id)
      .order('created_at', { ascending: false })

    if (membersError) {
      console.error('Error fetching members:', membersError)
    }

    // Fetch all pending invitations for organization
    const { data: invitations, error: invitationsError } = await supabase
      .from('invitations')
      .select('id, email, role, created_at, expires_at, token')
      .eq('organization_id', profile.organization_id)
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })

    if (invitationsError) {
      console.error('Error fetching invitations:', invitationsError)
    }

    // Combine into single list with type
    const teamMembers: TeamMember[] = (members || []).map(member => ({
      ...member,
      type: 'member' as const
    }))

    const teamInvitations: TeamInvitation[] = (invitations || []).map(invitation => ({
      ...invitation,
      type: 'invitation' as const
    }))

    // Return array sorted by created_at
    return [...teamMembers, ...teamInvitations].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  } catch (error) {
    console.error('Unexpected error in getTeamMembers:', error)
    return []
  }
}

/**
 * Removes a team member from the organization (soft delete)
 */
export async function removeTeamMember(userId: string) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get current user's profile
    const { data: currentUserProfile, error: currentProfileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (currentProfileError || !currentUserProfile) {
      return { error: 'User profile not found' }
    }

    // Verify current user is owner or admin
    if (currentUserProfile.role !== 'owner' && currentUserProfile.role !== 'admin') {
      return { error: 'Insufficient permissions. Only owners and admins can remove team members.' }
    }

    // Get target user's profile
    const { data: targetProfile, error: targetProfileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', userId)
      .single()

    if (targetProfileError || !targetProfile) {
      return { error: 'Target user not found' }
    }

    // Verify target user is in the same organization
    if (targetProfile.organization_id !== currentUserProfile.organization_id) {
      return { error: 'User not found in your organization' }
    }

    // Check target user is not the owner (can't remove owner)
    if (targetProfile.role === 'owner') {
      return { error: 'Cannot remove the organization owner' }
    }

    // Only owners can remove admins
    if (targetProfile.role === 'admin' && currentUserProfile.role !== 'owner') {
      return { error: 'Only owners can remove administrators' }
    }

    // Use database transaction for soft delete
    const { error: updateError } = await supabase.rpc('soft_delete_team_member', {
      p_user_id: userId,
      p_organization_id: currentUserProfile.organization_id
    })

    if (updateError) {
      // Fallback to direct update if RPC doesn't exist
      const { error: fallbackError } = await supabase
        .from('profiles')
        .update({ 
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .eq('organization_id', currentUserProfile.organization_id)

      if (fallbackError) {
        console.error('Error removing team member:', fallbackError)
        return { error: 'Failed to remove team member' }
      }
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error in removeTeamMember:', error)
    return { error: 'An unexpected error occurred' }
  }
}

/**
 * Resends an invitation by extending its expiration date
 */
export async function resendInvitation(invitationId: string) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get current user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { error: 'User profile not found' }
    }

    // Verify current user can invite
    if (profile.role !== 'owner' && profile.role !== 'admin') {
      return { error: 'Insufficient permissions to resend invitations' }
    }

    // Get the invitation
    const { data: invitation, error: inviteError } = await supabase
      .from('invitations')
      .select('*')
      .eq('id', invitationId)
      .eq('organization_id', profile.organization_id)
      .single()

    if (inviteError || !invitation) {
      return { error: 'Invitation not found' }
    }

    // Update invitation expires_at to NOW() + INTERVAL '7 days'
    const { data: updatedInvitation, error: updateError } = await supabase
      .from('invitations')
      .update({
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', invitationId)
      .eq('organization_id', profile.organization_id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating invitation:', updateError)
      return { error: 'Failed to resend invitation' }
    }

    // TODO: Send invitation email again

    return { success: true, invitation: updatedInvitation }
  } catch (error) {
    console.error('Unexpected error in resendInvitation:', error)
    return { error: 'An unexpected error occurred' }
  }
}

/**
 * Cancels a pending invitation
 */
export async function cancelInvitation(invitationId: string) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get current user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { error: 'User profile not found' }
    }

    // Verify ownership of invitation
    if (profile.role !== 'owner' && profile.role !== 'admin') {
      return { error: 'Insufficient permissions to cancel invitations' }
    }

    // Verify invitation belongs to user's organization
    const { data: invitation, error: inviteCheckError } = await supabase
      .from('invitations')
      .select('organization_id')
      .eq('id', invitationId)
      .single()

    if (inviteCheckError || !invitation) {
      return { error: 'Invitation not found' }
    }

    if (invitation.organization_id !== profile.organization_id) {
      return { error: 'Invitation not found in your organization' }
    }

    // Delete from invitations table
    const { error: deleteError } = await supabase
      .from('invitations')
      .delete()
      .eq('id', invitationId)
      .eq('organization_id', profile.organization_id)

    if (deleteError) {
      console.error('Error canceling invitation:', deleteError)
      return { error: 'Failed to cancel invitation' }
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error in cancelInvitation:', error)
    return { error: 'An unexpected error occurred' }
  }
}

/**
 * Updates a team member's role
 */
export async function updateTeamMemberRole(userId: string, newRole: 'admin' | 'member' | 'viewer') {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get current user's profile
    const { data: currentUserProfile, error: currentProfileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (currentProfileError || !currentUserProfile) {
      return { error: 'User profile not found' }
    }

    // Only owners can change roles
    if (currentUserProfile.role !== 'owner') {
      return { error: 'Only owners can change team member roles' }
    }

    // Get target user's profile
    const { data: targetProfile, error: targetProfileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', userId)
      .single()

    if (targetProfileError || !targetProfile) {
      return { error: 'Target user not found' }
    }

    // Verify target user is in the same organization
    if (targetProfile.organization_id !== currentUserProfile.organization_id) {
      return { error: 'User not found in your organization' }
    }

    // Cannot change owner's role
    if (targetProfile.role === 'owner') {
      return { error: 'Cannot change the organization owner\'s role' }
    }

    // Update the role
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ 
        role: newRole,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .eq('organization_id', currentUserProfile.organization_id)

    if (updateError) {
      console.error('Error updating team member role:', updateError)
      return { error: 'Failed to update team member role' }
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error in updateTeamMemberRole:', error)
    return { error: 'An unexpected error occurred' }
  }
}
