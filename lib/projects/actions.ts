'use server'

import { createClientAction } from '@/lib/supabase/server'
import { ProjectInsert, Project } from '@/lib/supabase/types'
import { revalidatePath } from 'next/cache'

export async function createProject(data: ProjectInsert) {
  const supabase = await createClientAction()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  // Get user's profile with organization and role
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('organization_id, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    throw new Error('User profile not found')
  }

  if (!profile.organization_id) {
    throw new Error('No organization found')
  }

  // Check user role - only owner, admin, member can create projects (viewers cannot)
  if (profile.role === 'viewer') {
    throw new Error('Insufficient permissions to create projects')
  }

  // Create project
  const { data: project, error } = await supabase
    .from('projects')
    .insert({
      ...data,
      created_by: user.id,
      organization_id: profile.organization_id,
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/dashboard/projects')
  return project
}

export async function updateProject(id: string, data: Partial<Project>) {
  const supabase = await createClientAction()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  // Update project
  const { data: project, error } = await supabase
    .from('projects')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/dashboard/projects')
  return project
}

export async function archiveProject(id: string) {
  const supabase = await createClientAction()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  // Get current project state
  const { data: project, error: getError } = await supabase
    .from('projects')
    .select('status')
    .eq('id', id)
    .single()

  if (getError) {
    throw new Error(getError.message)
  }

  // Toggle archive state
  const newStatus = project.status === 'archived' ? 'active' : 'archived'
  const { error } = await supabase
    .from('projects')
    .update({ status: newStatus })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/dashboard/projects')
}

export async function deleteProject(id: string) {
  const supabase = await createClientAction()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  // Get user's profile to check organization access
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('organization_id, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    throw new Error('User profile not found')
  }

  // Check if project exists and user has access to it
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('id, organization_id')
    .eq('id', id)
    .single()

  if (projectError || !project) {
    throw new Error('Project not found')
  }

  if (project.organization_id !== profile.organization_id) {
    throw new Error('Access denied - project belongs to different organization')
  }

  // Skip time entries check for now to avoid potential table issues
  // TODO: Re-enable when time_entries table is properly set up
  // const { count, error: countError } = await supabase
  //   .from('time_entries')
  //   .select('*', { count: 'exact', head: true })
  //   .eq('project_id', id)

  // if (countError) {
  //   throw new Error(countError.message)
  // }

  // if (count && count > 0) {
  //   throw new Error('Cannot delete project with time entries')
  // }

  // Delete project (hard delete for now to avoid RLS issues)
  console.log('Attempting to delete project with ID:', id)
  
  const { data, error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .select()

  console.log('Delete result:', { data, error })

  if (error) {
    console.error('Delete error:', error)
    throw new Error(error.message)
  }

  if (!data || data.length === 0) {
    console.warn('No rows were deleted - project may not exist or user lacks permission')
    throw new Error('Project could not be deleted')
  }

  console.log('Successfully deleted project:', data[0])

  revalidatePath('/dashboard/projects')
}