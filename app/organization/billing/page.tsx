import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function OrganizationBillingPage() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user's profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, organization_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization_id) {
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
            <span className="text-gray-900 font-medium">Billing</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            Manage Billing
          </h1>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <p className="text-gray-600">Billing management functionality coming soon...</p>
        </div>
      </div>
    </div>
  )
}
