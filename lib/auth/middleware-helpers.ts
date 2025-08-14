import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export type UserRole = 'owner' | 'admin' | 'member' | 'viewer'

interface AuthCheck {
  user: {
    id: string
    email: string
  }
  profile: {
    id: string
    role: UserRole
    organization_id: string
  }
  organization: {
    id: string
    name: string
    onboarding_completed: boolean
  }
}

/**
 * Checks if user is authenticated and has completed onboarding
 * Redirects to appropriate page if not
 * Returns user, profile, and organization data if authenticated
 */
export async function requireAuth(): Promise<AuthCheck> {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user profile with organization
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(`
      id,
      role,
      organization_id,
      organization:organizations!profiles_organization_id_fkey (
        id,
        name,
        onboarding_completed
      )
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    redirect('/onboarding')
  }

  if (!profile.organization_id || !profile.organization) {
    redirect('/onboarding')
  }

  if (profile.organization.onboarding_completed !== true) {
    redirect('/onboarding')
  }

  return {
    user: {
      id: user.id,
      email: user.email!
    },
    profile: {
      id: profile.id,
      role: profile.role as UserRole,
      organization_id: profile.organization_id
    },
    organization: {
      id: profile.organization.id,
      name: profile.organization.name,
      onboarding_completed: profile.organization.onboarding_completed
    }
  }
}

/**
 * Requires specific roles to access a resource
 * Redirects to dashboard if user doesn't have required role
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<AuthCheck> {
  const authData = await requireAuth()
  
  if (!allowedRoles.includes(authData.profile.role)) {
    redirect('/dashboard')
  }
  
  return authData
}

/**
 * Checks if user has one of the allowed roles
 */
export function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole)
}

/**
 * Role hierarchy helpers
 */
export const roleHierarchy: Record<UserRole, number> = {
  owner: 4,
  admin: 3,
  member: 2,
  viewer: 1
}

export function hasMinimumRole(userRole: UserRole, minimumRole: UserRole): boolean {
  return roleHierarchy[userRole] >= roleHierarchy[minimumRole]
}

/**
 * Permission helpers
 */
export const permissions = {
  canManageOrganization: (role: UserRole) => role === 'owner',
  canManageTeam: (role: UserRole) => ['owner', 'admin'].includes(role),
  canManageProjects: (role: UserRole) => ['owner', 'admin', 'member'].includes(role),
  canViewReports: (role: UserRole) => true, // All roles can view reports
  canEditSettings: (role: UserRole) => ['owner', 'admin'].includes(role),
}
