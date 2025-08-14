'use server'

import { createClient, createServiceRoleClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/database.types'

type Profile = Database['public']['Tables']['profiles']['Row']
type Organization = Database['public']['Tables']['organizations']['Row']
type Invitation = Database['public']['Tables']['invitations']['Row']

interface CreateOrganizationParams {
  name: string
  website?: string | null
  company_size?: string
  goals?: string
  industry?: string | null
}

// Map frontend goal values to database constraint values
function mapGoalValue(goal: string | undefined): string | null {
  const goalMapping: { [key: string]: string } = {
    'monitor': 'monitor_employees',
    'productivity': 'track_productivity', 
    'exploring': 'just_exploring'
  }
  return goal ? goalMapping[goal] || goal : null
}

export async function createOrganization(params: CreateOrganizationParams): Promise<{ error: string } | { success: boolean }> {
  'use server'
  
  console.log('createOrganization called with params:', params)
  
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { error: 'Authentication required' }
    }

    // Get user's profile - try with maybeSingle to handle potential RLS issues
    let { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .maybeSingle()

    // If profile fetch fails due to RLS, try to create profile first
    if (profileError) {
      console.error('Profile fetch error in createOrganization:', profileError)
      console.error('User ID:', user.id)
      console.error('Attempting to create profile...')
      
      // Try to create the profile if it doesn't exist
      const { error: createProfileError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email!,
          full_name: user.user_metadata?.full_name || '',
          role: 'member',
          organization_id: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .maybeSingle()
      
      if (createProfileError && createProfileError.code !== '23505') { // 23505 is unique violation
        console.error('Failed to create profile:', createProfileError)
        return { error: 'Failed to create user profile' }
      }
      
      // Try to fetch again
      const { data: retryProfile, error: retryError } = await supabase
        .from('profiles')
        .select('organization_id, role')
        .eq('id', user.id)
        .maybeSingle()
        
      if (retryError || !retryProfile) {
        console.error('Still cannot fetch profile after creation attempt:', retryError)
        return { error: 'User profile not found' }
      }
      
      // Use the retry profile
      profile = retryProfile
    }
    
    if (!profile) {
      console.error('Profile is null')
      return { error: 'User profile not found' }
    }

    let organizationId: string

    // If user already has an organization, update it
    if (profile.organization_id) {
      // Only owners can update organization during onboarding
      if (profile.role !== 'owner') {
        return { error: 'Only organization owners can complete onboarding' }
      }

      // Update the existing organization
      const { data: organization, error: orgError } = await supabase
        .from('organizations')
        .update({
                  name: params.name,
        website: params.website,
        size: params.company_size?.replace(/\s+/g, ''), // Remove spaces to match constraint format
        goal: params.goals, // Note: DB column is 'goal', not 'goals'
        industry: params.industry,
        onboarding_completed: true,
        updated_at: new Date().toISOString()
        })
        .eq('id', profile.organization_id)
        .select()
        .single()

      if (orgError) {
        console.error('Error updating organization:', orgError)
        return { error: 'Failed to update organization' }
      }

      organizationId = organization.id
    } else {
      // Create new organization for user without one
      // Generate a unique slug from the organization name
      const baseSlug = params.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
      const slug = `${baseSlug}-${Date.now()}`

      // Use service role client to bypass RLS for organization creation
      const serviceClient = createServiceRoleClient()
      const { data: newOrganization, error: createOrgError } = await serviceClient
        .from('organizations')
        .insert({
          name: params.name,
          slug: slug,
          website: params.website,
          size: params.company_size?.replace(/\s+/g, ''), // Remove spaces to match constraint format
          goal: mapGoalValue(params.goals), // Map frontend values to DB constraint values
          industry: params.industry,
          onboarding_completed: true,
          owner_id: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (createOrgError) {
        console.error('Error creating organization:', createOrgError)
        console.error('Organization data attempted:', {
          name: params.name,
          slug: slug,
          website: params.website,
          size: params.company_size?.replace(/\s+/g, ''),
          goal: mapGoalValue(params.goals),
          industry: params.industry,
          owner_id: user.id
        })
        return { error: `Failed to create organization: ${createOrgError.message}` }
      }

      // Update profile to link to the new organization and make user owner
      // Use service role client to ensure we can update the profile
      const { error: updateProfileError } = await serviceClient
        .from('profiles')
        .update({
          organization_id: newOrganization.id,
          role: 'owner',
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (updateProfileError) {
        console.error('Error updating profile:', updateProfileError)
        return { error: 'Failed to link user to organization' }
      }

      organizationId = newOrganization.id
    }

    // TODO: Create default project categories once the table is in the database types

    // Create default app categories for productivity tracking
    const defaultAppCategories = [
      { 
        app_name: 'Visual Studio Code',
        category: 'Development',
        productivity_type: 'productive',
        organization_id: organizationId
      },
      {
        app_name: 'Chrome',
        category: 'Browsing',
        productivity_type: 'neutral',
        organization_id: organizationId
      },
      {
        app_name: 'Slack',
        category: 'Communication',
        productivity_type: 'productive',
        organization_id: organizationId
      },
      {
        app_name: 'YouTube',
        category: 'Entertainment',
        productivity_type: 'distracting',
        organization_id: organizationId
      }
    ]

    const { error: appCategoriesError } = await supabase
      .from('app_categories')
      .insert(defaultAppCategories)

    if (appCategoriesError) {
      console.error('Error creating default app categories:', appCategoriesError)
      // Continue anyway
    }

    // Revalidate the dashboard page
    revalidatePath('/dashboard')
    revalidatePath('/onboarding')
    
    return { success: true }
  } catch (error) {
    console.error('Unexpected error in createOrganization:', error)
    // Ensure we always return a plain object
    if (error instanceof Error) {
      return { error: error.message }
    }
    return { error: 'An unexpected error occurred' }
  }
}

interface InviteMemberData {
  email: string
  role: 'owner' | 'admin' | 'member' | 'viewer'
}

export async function inviteInitialMembers(members: InviteMemberData[]) {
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

    // Create invitations with proper structure
    const invitationData = members.map(member => ({
      organization_id: profile.organization_id,
      email: member.email,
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

    return createdInvitations
  } catch (error) {
    console.error('Unexpected error inviting team members:', error)
    return { error: 'An unexpected error occurred' }
  }
}

type OnboardingStatus = 
  | { status: 'no-org'; redirect: '/onboarding' }
  | { status: 'incomplete'; redirect: '/onboarding' }
  | { status: 'complete'; redirect: '/dashboard' }

export async function checkOnboardingStatus(): Promise<OnboardingStatus> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { status: 'no-org', redirect: '/onboarding' }
    }

    // Get user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return { status: 'no-org', redirect: '/onboarding' }
    }

    // If profile exists but no organization, user needs to complete onboarding
    if (!profile.organization_id) {
      return { status: 'no-org', redirect: '/onboarding' }
    }

    // Check organization onboarding status
    const { data: organization, error: orgError } = await supabase
      .from('organizations')
      .select('onboarding_completed')
      .eq('id', profile.organization_id)
      .single()

    if (orgError || !organization) {
      return { status: 'no-org', redirect: '/onboarding' }
    }

    if (organization.onboarding_completed !== true) {
      return { status: 'incomplete', redirect: '/onboarding' }
    }

    return { status: 'complete', redirect: '/dashboard' }
  } catch (error) {
    console.error('Error checking onboarding status:', error)
    // Default to onboarding in case of error
    return { status: 'no-org', redirect: '/onboarding' }
  }
}
