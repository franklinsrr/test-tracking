import { inviteTeamMember, removeTeamMember, updateMemberRole, getTeamMembers, resendInvitation } from '@/lib/team/actions'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { mockUser, mockTeamMember, createMockSupabaseClient } from '../utils/test-utils'

// Mock Supabase client
jest.mock('@supabase/auth-helpers-nextjs')

// Mock email service
jest.mock('@/lib/email/service', () => ({
  sendInvitationEmail: jest.fn().mockResolvedValue({ success: true }),
}))

describe('Team Actions', () => {
  let mockSupabase: any

  beforeEach(() => {
    jest.clearAllMocks()
    mockSupabase = createMockSupabaseClient()
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  describe('inviteTeamMember', () => {
    it('sends invitation successfully', async () => {
      const invitationData = {
        email: 'newmember@example.com',
        role: 'member' as const,
        teamId: 'team-1',
      }

      const expectedInvitation = {
        id: 'invitation-1',
        email: 'newmember@example.com',
        role: 'member',
        team_id: 'team-1',
        invited_by: mockUser.id,
        status: 'pending',
        expires_at: expect.any(String),
        created_at: expect.any(String),
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: [expectedInvitation],
          error: null,
        }),
        select: jest.fn().mockReturnThis(),
      })

      const result = await inviteTeamMember(invitationData)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(expectedInvitation)
      expect(mockSupabase.from).toHaveBeenCalledWith('team_invitations')
    })

    it('validates email format', async () => {
      const invalidInvitation = {
        email: 'invalid-email',
        role: 'member' as const,
        teamId: 'team-1',
      }

      const result = await inviteTeamMember(invalidInvitation)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid email address')
    })

    it('validates role', async () => {
      const invalidInvitation = {
        email: 'test@example.com',
        role: 'invalid-role' as any,
        teamId: 'team-1',
      }

      const result = await inviteTeamMember(invalidInvitation)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid role')
    })

    it('prevents duplicate invitations', async () => {
      const invitationData = {
        email: 'existing@example.com',
        role: 'member' as const,
        teamId: 'team-1',
      }

      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [{ email: 'existing@example.com' }], // Existing invitation
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
        })

      const result = await inviteTeamMember(invitationData)

      expect(result.success).toBe(false)
      expect(result.error).toContain('User is already invited or a member')
    })

    it('prevents inviting existing team members', async () => {
      const invitationData = {
        email: 'member@example.com',
        role: 'member' as const,
        teamId: 'team-1',
      }

      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [], // No pending invitations
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [{ email: 'member@example.com' }], // Existing member
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
          inner: jest.fn().mockReturnThis(),
        })

      const result = await inviteTeamMember(invitationData)

      expect(result.success).toBe(false)
      expect(result.error).toContain('User is already a team member')
    })

    it('handles invitation creation errors', async () => {
      const invitationData = {
        email: 'test@example.com',
        role: 'member' as const,
        teamId: 'team-1',
      }

      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({ data: [], error: null }),
          eq: jest.fn().mockReturnThis(),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({ data: [], error: null }),
          eq: jest.fn().mockReturnThis(),
          inner: jest.fn().mockReturnThis(),
        })
        .mockReturnValueOnce({
          insert: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database error' },
          }),
          select: jest.fn().mockReturnThis(),
        })

      const result = await inviteTeamMember(invitationData)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Database error')
    })

    it('sends invitation email', async () => {
      const { sendInvitationEmail } = require('@/lib/email/service')
      
      const invitationData = {
        email: 'test@example.com',
        role: 'member' as const,
        teamId: 'team-1',
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: [{ id: 'invitation-1', ...invitationData }],
          error: null,
        }),
        select: jest.fn().mockReturnThis(),
      })

      await inviteTeamMember(invitationData)

      expect(sendInvitationEmail).toHaveBeenCalledWith({
        email: 'test@example.com',
        invitationId: 'invitation-1',
        teamName: expect.any(String),
        inviterName: expect.any(String),
      })
    })
  })

  describe('removeTeamMember', () => {
    it('removes team member successfully', async () => {
      const memberId = 'member-1'

      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: [{ id: memberId }],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const result = await removeTeamMember(memberId)

      expect(result.success).toBe(true)
      expect(mockSupabase.from).toHaveBeenCalledWith('team_members')
    })

    it('handles removal errors', async () => {
      const memberId = 'member-1'

      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Cannot remove team owner' },
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const result = await removeTeamMember(memberId)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Cannot remove team owner')
    })

    it('prevents removing non-existent member', async () => {
      const memberId = 'non-existent'

      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const result = await removeTeamMember(memberId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Team member not found')
    })

    it('prevents removing team owner', async () => {
      const ownerId = 'owner-1'

      // Mock check for owner role
      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [{ role: 'owner' }],
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockReturnThis(),
        })

      const result = await removeTeamMember(ownerId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Cannot remove team owner')
    })
  })

  describe('updateMemberRole', () => {
    it('updates member role successfully', async () => {
      const memberId = 'member-1'
      const newRole = 'admin'

      const updatedMember = {
        id: memberId,
        role: newRole,
        updated_at: new Date().toISOString(),
      }

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: [updatedMember],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
      })

      const result = await updateMemberRole(memberId, newRole)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(updatedMember)
    })

    it('validates role values', async () => {
      const memberId = 'member-1'
      const invalidRole = 'invalid-role'

      const result = await updateMemberRole(memberId, invalidRole as any)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid role')
    })

    it('prevents changing owner role', async () => {
      const ownerId = 'owner-1'
      const newRole = 'member'

      // Mock check for current role
      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [{ role: 'owner' }],
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockReturnThis(),
        })

      const result = await updateMemberRole(ownerId, newRole)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Cannot change owner role')
    })

    it('handles update errors', async () => {
      const memberId = 'member-1'
      const newRole = 'admin'

      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [{ role: 'member' }],
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockReturnThis(),
        })
        .mockReturnValueOnce({
          update: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Update failed' },
          }),
          eq: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
        })

      const result = await updateMemberRole(memberId, newRole)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Update failed')
    })
  })

  describe('getTeamMembers', () => {
    it('fetches team members successfully', async () => {
      const teamId = 'team-1'
      const mockMembers = [
        {
          id: 'member-1',
          user_id: 'user-1',
          team_id: teamId,
          role: 'owner',
          status: 'active',
          profiles: { full_name: 'John Doe', email: 'john@example.com' },
        },
        {
          id: 'member-2',
          user_id: 'user-2',
          team_id: teamId,
          role: 'member',
          status: 'active',
          profiles: { full_name: 'Jane Smith', email: 'jane@example.com' },
        },
      ]

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: mockMembers,
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      const result = await getTeamMembers(teamId)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockMembers)
      expect(result.data).toHaveLength(2)
    })

    it('handles fetch errors', async () => {
      const teamId = 'team-1'

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Access denied' },
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      const result = await getTeamMembers(teamId)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Access denied')
    })

    it('returns empty array for team with no members', async () => {
      const teamId = 'empty-team'

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      const result = await getTeamMembers(teamId)

      expect(result.success).toBe(true)
      expect(result.data).toEqual([])
    })

    it('orders members by role and join date', async () => {
      const teamId = 'team-1'

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      await getTeamMembers(teamId)

      expect(mockSupabase.from().order).toHaveBeenCalledWith('created_at', { ascending: true })
    })
  })

  describe('resendInvitation', () => {
    it('resends invitation successfully', async () => {
      const invitationId = 'invitation-1'
      const mockInvitation = {
        id: invitationId,
        email: 'test@example.com',
        status: 'pending',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [mockInvitation],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis(),
        update: jest.fn().mockResolvedValue({
          data: [{ ...mockInvitation, expires_at: expect.any(String) }],
          error: null,
        }),
      })

      const result = await resendInvitation(invitationId)

      expect(result.success).toBe(true)
    })

    it('handles expired invitations', async () => {
      const invitationId = 'invitation-1'
      const expiredInvitation = {
        id: invitationId,
        email: 'test@example.com',
        status: 'pending',
        expires_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Expired
      }

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [expiredInvitation],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis(),
      })

      const result = await resendInvitation(invitationId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invitation has expired')
    })

    it('handles already accepted invitations', async () => {
      const invitationId = 'invitation-1'
      const acceptedInvitation = {
        id: invitationId,
        email: 'test@example.com',
        status: 'accepted',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [acceptedInvitation],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis(),
      })

      const result = await resendInvitation(invitationId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invitation has already been accepted')
    })

    it('extends invitation expiry when resending', async () => {
      const invitationId = 'invitation-1'
      const mockInvitation = {
        id: invitationId,
        email: 'test@example.com',
        status: 'pending',
        expires_at: new Date().toISOString(),
      }

      const updateSpy = jest.fn().mockResolvedValue({
        data: [mockInvitation],
        error: null,
      })

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [mockInvitation],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis(),
        update: updateSpy,
      })

      await resendInvitation(invitationId)

      expect(updateSpy).toHaveBeenCalledWith({
        expires_at: expect.any(String), // Should be a future date
      })
    })
  })

  describe('Team Integration', () => {
    it('handles complete team member lifecycle', async () => {
      // Invite member
      const invitationData = {
        email: 'lifecycle@example.com',
        role: 'member' as const,
        teamId: 'team-1',
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: [{ id: 'invitation-1', ...invitationData }],
          error: null,
        }),
        select: jest.fn().mockReturnThis(),
      })

      const inviteResult = await inviteTeamMember(invitationData)
      expect(inviteResult.success).toBe(true)

      // Update role after joining
      const memberId = 'member-1'
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: [{ id: memberId, role: 'admin' }],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
      })

      const updateResult = await updateMemberRole(memberId, 'admin')
      expect(updateResult.success).toBe(true)

      // Remove member
      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: [{ id: memberId }],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const removeResult = await removeTeamMember(memberId)
      expect(removeResult.success).toBe(true)
    })
  })
})
