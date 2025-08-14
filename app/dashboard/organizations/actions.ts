'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function leaveOrganization() {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.organization_id) {
      return { error: 'Profile not found' }
    }

    // If user is owner, check if there are other admins
    if (profile.role === 'owner') {
      const { data: admins, error: adminsError } = await supabase
        .from('profiles')
        .select('id')
        .eq('organization_id', profile.organization_id)
        .eq('role', 'admin')
        .neq('id', user.id)

      if (adminsError) {
        return { error: 'Failed to check organization admins' }
      }

      if (!admins || admins.length === 0) {
        // No other admins, organization would be orphaned
        return { error: 'Cannot leave organization. Please assign another admin first.' }
      }

      // Transfer ownership to the first admin
      const newOwnerId = admins[0].id
      const { error: transferError } = await supabase
        .from('profiles')
        .update({ role: 'owner' })
        .eq('id', newOwnerId)

      if (transferError) {
        return { error: 'Failed to transfer ownership' }
      }
    }

    // Remove user from organization
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ 
        organization_id: null,
        role: 'member', // Reset to default role
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    if (updateError) {
      return { error: 'Failed to leave organization' }
    }

    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    console.error('Error leaving organization:', error)
    return { error: 'An unexpected error occurred' }
  }
}

export async function cancelSubscription() {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get user's profile and verify they're the owner
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.organization_id) {
      return { error: 'Profile not found' }
    }

    if (profile.role !== 'owner') {
      return { error: 'Only organization owners can cancel subscriptions' }
    }

    // TODO: Integrate with Stripe to cancel subscription
    // For now, just update the organization status
    const { error: updateError } = await supabase
      .from('organizations')
      .update({
        subscription_status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', profile.organization_id)

    if (updateError) {
      return { error: 'Failed to cancel subscription' }
    }

    revalidatePath('/dashboard/organizations')
    return { success: true }
  } catch (error) {
    console.error('Error cancelling subscription:', error)
    return { error: 'An unexpected error occurred' }
  }
}

export async function updateOrganization(data: {
  name: string
  website?: string
  industry?: string
  company_size?: string
}) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get user's profile and verify permissions
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.organization_id) {
      return { error: 'Profile not found' }
    }

    if (profile.role !== 'owner' && profile.role !== 'admin') {
      return { error: 'Only owners and admins can update organization details' }
    }

    // Update organization
    const { error: updateError } = await supabase
      .from('organizations')
      .update({
        ...data,
        updated_at: new Date().toISOString()
      })
      .eq('id', profile.organization_id)

    if (updateError) {
      return { error: 'Failed to update organization' }
    }

    revalidatePath('/dashboard/organizations')
    return { success: true }
  } catch (error) {
    console.error('Error updating organization:', error)
    return { error: 'An unexpected error occurred' }
  }
}
