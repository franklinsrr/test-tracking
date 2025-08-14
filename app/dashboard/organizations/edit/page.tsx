import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import EditOrganizationForm from './edit-form'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function EditOrganizationPage() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user's profile with organization
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(`
      role,
      organization:organizations!profiles_organization_id_fkey (
        id,
        name,
        website,
        industry,
        company_size
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization) {
    redirect('/dashboard/organizations')
  }

  // Check permissions
  if (profile.role !== 'owner' && profile.role !== 'admin') {
    redirect('/dashboard/organizations')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Edit Organization</h1>
        <p className="text-gray-600 mt-1">Update your organization's details</p>
      </div>

      <EditOrganizationForm organization={profile.organization} />
    </div>
  )
}
