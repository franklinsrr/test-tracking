import { Database } from '@/lib/database.types'

// Database types
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type Invitation = Database['public']['Tables']['invitations']['Row']
export type InvitationInsert = Database['public']['Tables']['invitations']['Insert']
export type InvitationUpdate = Database['public']['Tables']['invitations']['Update']

// Application types
export type UserRole = 'owner' | 'admin' | 'member' | 'viewer'

export interface TeamMember {
  id: string
  email: string
  full_name: string | null
  role: string
  avatar_url: string | null
  created_at: string
  is_active?: boolean
  type: 'member'
}

export interface TeamInvitation {
  id: string
  email: string
  role: string
  created_at: string
  expires_at: string
  token: string
  type: 'invitation'
}

export type TeamMemberOrInvitation = TeamMember | TeamInvitation

// Action response types
export type ActionResponse<T = void> = 
  | { success: true; data?: T }
  | { success: false; error: string }

export type InviteResponse = 
  | { success: true; invitation: Invitation }
  | { error: string }

export type RemoveResponse = 
  | { success: true }
  | { error: string }

export type ResendResponse = 
  | { success: true; invitation: Invitation }
  | { error: string }

export type CancelResponse = 
  | { success: true }
  | { error: string }

export type UpdateRoleResponse = 
  | { success: true }
  | { error: string }

// Permission helpers
export const canInviteMembers = (role: string): boolean => {
  return role === 'owner' || role === 'admin'
}

export const canRemoveMembers = (role: string): boolean => {
  return role === 'owner' || role === 'admin'
}

export const canRemoveAdmin = (role: string): boolean => {
  return role === 'owner'
}

export const canUpdateRoles = (role: string): boolean => {
  return role === 'owner'
}

export const getRoleDisplayName = (role: string): string => {
  switch (role) {
    case 'owner':
      return 'Owner'
    case 'admin':
      return 'Administrator'
    case 'member':
      return 'Member'
    case 'viewer':
      return 'Viewer'
    default:
      return role.charAt(0).toUpperCase() + role.slice(1)
  }
}

export const getRoleDescription = (role: string): string => {
  switch (role) {
    case 'owner':
      return 'Full access to all features and settings'
    case 'admin':
      return 'Can manage team members and most settings'
    case 'member':
      return 'Can track time and manage their own data'
    case 'viewer':
      return 'Read-only access to reports and data'
    default:
      return ''
  }
}
