'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, X, ChevronDown, Copy, Check, Search, Edit, UserX, Pause, MoreVertical } from 'lucide-react'
import { inviteTeamMembers, removeTeamMember } from './actions'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

interface Member {
  id: string
  email: string
  full_name: string | null
  role: string
  created_at: string | null
  avatar_url: string | null
}

interface Invitation {
  id: string
  email: string
  role: string | null
  created_at: string | null
  expires_at: string | null
  token: string | null
}

interface MembersClientProps {
  initialData: {
    error: string | null
    members: Member[]
    invitations: Invitation[]
    currentUserRole: string
    organizationId?: string
    organizationName?: string
  }
}

interface InviteRow {
  id: string
  email: string
  role: 'admin' | 'member' | 'viewer'
}

export function MembersClient({ initialData }: MembersClientProps) {
  const [members, setMembers] = useState(initialData.members)
  const [invitations, setInvitations] = useState(initialData.invitations)
  const [activeTab, setActiveTab] = useState<'members' | 'invites'>('members')
  const [searchQuery, setSearchQuery] = useState('')
  
  // Count members vs invites for tabs
  const membersCount = members.length
  const invitesCount = invitations.length

  // Handle insufficient permissions
  if (initialData.error === 'insufficient_permissions') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to view this page.</p>
          <p className="text-sm text-gray-500 mt-2">Only administrators and owners can manage team members.</p>
        </div>
      </div>
    )
  }

  // Filter members and invitations based on search
  const filteredMembers = members.filter(member => 
    member.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  )
  
  const filteredInvitations = invitations.filter(invitation =>
    invitation.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Action handlers
  const handleEditMember = (memberId: string) => {
    // TODO: Implement edit functionality
    toast.info('Edit member functionality coming soon')
  }

  const handleSuspendMember = (memberId: string) => {
    // TODO: Implement suspend functionality
    toast.info('Suspend member functionality coming soon')
  }

  const handleDeleteMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return

    try {
      const result = await removeTeamMember(memberId)
      if (result.success) {
        toast.success('Member removed successfully')
        setMembers(members.filter(m => m.id !== memberId))
      } else {
        toast.error(result.error || 'Failed to remove member')
      }
    } catch (error) {
      toast.error('Failed to remove member')
    }
  }



  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }
    return email.slice(0, 2).toUpperCase()
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-700'
      case 'admin': return 'bg-blue-100 text-blue-700'
      case 'member': return 'bg-gray-100 text-gray-700'
      case 'viewer': return 'bg-yellow-100 text-yellow-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Members</h1>
          <p className="text-gray-600 mt-1">
            Manage and invite team members{initialData.organizationName ? ` to ${initialData.organizationName}` : ''}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('members')}
            className={cn(
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'members'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            MEMBERS ({membersCount})
          </button>
          <button
            onClick={() => setActiveTab('invites')}
            className={cn(
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'invites'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            INVITES ({invitesCount})
          </button>
        </nav>
      </div>

      {/* Member count info */}
      <div>
        <p className="text-sm text-gray-600">
          {membersCount} of {membersCount} members count toward your pricing plan
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search members"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          />
        </div>

        {/* Role filter and Add button */}
        <div className="flex items-center gap-3">
          <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent">
            <option>All roles</option>
            <option>Organization owner</option>
            <option>Admin</option>
            <option>Member</option>
          </select>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors">
            Add members
          </button>
        </div>
      </div>

      {/* Batch actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent">
            <option>Batch actions</option>
            <option>Remove member</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Member</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Status</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Role</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Projects</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Time tracking status</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Date added</th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {activeTab === 'members' && filteredMembers.map((member) => (
              <tr key={member.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-medium text-sm">
                      {getInitials(member.full_name, member.email)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {member.full_name || member.email.split('@')[0]}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Active
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                    getRoleBadgeColor(member.role)
                  )}>
                    {member.role === 'owner' ? 'Organization owner' : member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className="text-sm text-gray-900">1</span>
                </td>
                <td className="py-4 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Enabled
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-gray-500">
                  {member.created_at ? new Date(member.created_at).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  }) : 'Unknown'}
                </td>
                <td className="py-4 px-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1"
                      >
                        Actions
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => handleEditMember(member.id)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSuspendMember(member.id)}>
                        <Pause className="mr-2 h-4 w-4" />
                        Suspend
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => handleDeleteMember(member.id)}
                        className="text-red-600 focus:text-red-600"
                        disabled={member.role === 'owner'}
                      >
                        <UserX className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
            
            {activeTab === 'invites' && filteredInvitations.map((invitation) => (
              <tr key={invitation.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-medium text-sm">
                      {invitation.email.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {invitation.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                    Pending
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                    getRoleBadgeColor(invitation.role || 'member')
                  )}>
                    {invitation.role ? invitation.role.charAt(0).toUpperCase() + invitation.role.slice(1) : 'Member'}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className="text-sm text-gray-900">0</span>
                </td>
                <td className="py-4 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    Pending
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-gray-500">
                  {invitation.created_at ? new Date(invitation.created_at).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  }) : 'Unknown'}
                </td>
                <td className="py-4 px-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1"
                      >
                        Actions
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => toast.info('Resend invite functionality coming soon')}>
                        <Copy className="mr-2 h-4 w-4" />
                        Resend invite
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => toast.info('Cancel invite functionality coming soon')}
                        className="text-red-600 focus:text-red-600"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel invite
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {activeTab === 'members' && filteredMembers.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No members found</p>
          </div>
        )}
        
        {activeTab === 'invites' && filteredInvitations.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No pending invites</p>
          </div>
        )}
        
        {/* Showing results count */}
        {(activeTab === 'members' ? filteredMembers.length : filteredInvitations.length) > 0 && (
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Showing {activeTab === 'members' ? filteredMembers.length : filteredInvitations.length} of {activeTab === 'members' ? membersCount : invitesCount} {activeTab === 'members' ? 'member' : 'invite'}{(activeTab === 'members' ? membersCount : invitesCount) !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
