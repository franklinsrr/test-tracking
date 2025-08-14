import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import OrganizationsClient from './organizations-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function OrganizationsPage() {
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
      id,
      role,
      organization:organizations!profiles_organization_id_fkey (
        id,
        name,
        website,
        created_at,
        subscription_status,
        subscription_plan
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization) {
    redirect('/onboarding')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Organizations</h1>
        <button
          onClick={() => {
            // This will be handled client-side
          }}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors cursor-not-allowed opacity-75"
          disabled
          title="Leave current organization first"
        >
          Add organization
        </button>
      </div>

      <OrganizationsClient 
        organization={profile.organization}
        userRole={profile.role}
        userEmail={user.email || ''}
      />
    </div>
  )
}
