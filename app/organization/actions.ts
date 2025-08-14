'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateOrganizationSettings(data: {
  name?: string
  industry?: string
  address?: string
  start_week_on?: string
  timezone?: string
}) {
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
      return { error: 'Only organization owners can update settings' }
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
      console.error('Error updating organization:', updateError)
      return { error: 'Failed to update organization settings' }
    }

    revalidatePath('/organization')
    return { success: true }
  } catch (error) {
    console.error('Unexpected error in updateOrganizationSettings:', error)
    return { error: 'An unexpected error occurred' }
  }
}

export async function uploadOrganizationLogo(file: File) {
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
      return { error: 'Only organization owners can upload logos' }
    }

    // Generate unique filename
    const fileExt = file.name.split('.').pop()
    const fileName = `${profile.organization_id}-${Date.now()}.${fileExt}`
    const filePath = `organizations/${fileName}`

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('logos')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Error uploading logo:', uploadError)
      return { error: 'Failed to upload logo' }
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('logos')
      .getPublicUrl(filePath)

    // Update organization with logo URL
    const { error: updateError } = await supabase
      .from('organizations')
      .update({
        logo_url: publicUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', profile.organization_id)

    if (updateError) {
      // Clean up uploaded file
      await supabase.storage.from('logos').remove([filePath])
      return { error: 'Failed to update organization logo' }
    }

    revalidatePath('/organization')
    return { success: true, url: publicUrl }
  } catch (error) {
    console.error('Unexpected error in uploadOrganizationLogo:', error)
    return { error: 'An unexpected error occurred' }
  }
}
