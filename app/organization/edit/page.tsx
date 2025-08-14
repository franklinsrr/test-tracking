import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import OrganizationSettingsForm from '../organization-settings-form'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function OrganizationEditPage() {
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
        industry,
        address,
        logo_url,
        start_week_on,
        timezone
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization) {
    redirect('/dashboard')
  }

  // Only organization owners can access this page
  if (profile.role !== 'owner') {
    redirect('/dashboard')
  }

  return (
    <div>
      {/* Breadcrumb Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-4">
          <Link 
            href="/organization"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div className="text-sm text-gray-600">
            <span>Settings</span>
            <span className="mx-2">{'>'}</span>
            <span>Organization</span>
            <span className="mx-2">{'>'}</span>
            <span className="text-gray-900 font-medium">Company information</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            Edit Organization
          </h1>
        </div>

        <OrganizationSettingsForm organization={profile.organization} />
      </div>
    </div>
  )
}
