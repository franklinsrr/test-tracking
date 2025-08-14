import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProjectsClient from './projects-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

/**
 * Projects Page Component (Server-side)
 * 
 * Fetches projects data on the server before rendering to eliminate loading flicker.
 * Passes initial data to the client component for immediate display.
 */
export default async function ProjectsPage() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user's profile with organization
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('organization_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization_id) {
    redirect('/dashboard')
  }

  // Fetch projects data on the server
  const { data: projectsData, error: projectsError } = await supabase
    .from('projects')
    .select('*')
    .eq('organization_id', profile.organization_id)
    .order('created_at', { ascending: false })

  // Process projects with calculated fields
  const initialProjects = projectsData?.map((project: any) => {
    return {
      ...project,
      totalTime: '0h 0m', // Simplified for now
      activeTasks: 0,
      completedTasks: 0,
      teamMembers: [] // Would need to join with project members table when implemented
    }
  }) || []

  return (
    <ProjectsClient 
      initialProjects={initialProjects}
      organizationId={profile.organization_id}
    />
  )
}