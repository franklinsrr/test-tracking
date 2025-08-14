import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import InvoicesClient from './invoices-client'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Subscription Invoices - TimeFlows',
  description: 'View and manage your subscription invoices',
}

export default async function InvoicesPage() {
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
        subscription_status,
        subscription_plan,
        subscription_end_date,
        stripe_customer_id,
        stripe_subscription_id
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.organization) {
    redirect('/dashboard/organizations')
  }

  // Check permissions - only owners and admins can view billing
  if (profile.role !== 'owner' && profile.role !== 'admin') {
    redirect('/dashboard/organizations')
  }

  const { organization } = profile

  return (
    <InvoicesClient
      organization={organization}
      currentUserRole={profile.role}
    />
  )
}
