'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Plus, X, Copy, Check } from 'lucide-react'
import { inviteTeamMembers } from '../actions'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface InviteFormProps {
  organizationId: string
}

interface InviteRow {
  id: string
  email: string
  role: 'admin' | 'member' | 'viewer'
}

export function InviteForm({ organizationId }: InviteFormProps) {
  const router = useRouter()
  const [isInviting, setIsInviting] = useState(false)
  const [copied, setCopied] = useState(false)
  
  const [invites, setInvites] = useState<InviteRow[]>([
    { id: '1', email: '', role: 'member' }
  ])

  const inviteLink = `https://app.timeflows.com/organizations/invite/${organizationId}`

  const addInvite = () => {
    setInvites([...invites, { 
      id: Date.now().toString(), 
      email: '', 
      role: 'member' 
    }])
  }

  const removeInvite = (id: string) => {
    if (invites.length > 1) {
      setInvites(invites.filter(invite => invite.id !== id))
    }
  }

  const updateInvite = (id: string, field: 'email' | 'role', value: string) => {
    setInvites(invites.map(invite => 
      invite.id === id ? { ...invite, [field]: value } : invite
    ))
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Invite link copied to clipboard')
  }

  const handleSendInvites = async () => {
    const validInvites = invites.filter(i => i.email)

    if (validInvites.length === 0) {
      toast.error('Please enter at least one email address')
      return
    }

    setIsInviting(true)
    try {
      const result = await inviteTeamMembers(validInvites.map(i => ({
        email: i.email,
        role: i.role
      })))

      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success(`${result.length} invitation(s) sent successfully`)
        router.push('/dashboard/members')
      }
    } catch (error) {
      toast.error('Failed to send invitations')
    } finally {
      setIsInviting(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
      <button
        onClick={() => router.push('/dashboard/members')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to members
      </button>

      <h1 className="text-2xl font-semibold mb-2">Invite Team Members</h1>
      <p className="text-gray-600 mb-8">
        Send invitations to your team members to join your organization on TimeFlows.
      </p>

      {/* Email Invitations */}
      <div className="mb-8">
        <h2 className="font-medium mb-4">Send invitations via email</h2>
        
        <div className="space-y-3 mb-4">
          {invites.map((invite, index) => (
            <div key={invite.id} className="flex gap-3">
              <input
                type="email"
                value={invite.email}
                onChange={(e) => updateInvite(invite.id, 'email', e.target.value)}
                placeholder="email@company.com"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
              <select
                value={invite.role}
                onChange={(e) => updateInvite(invite.id, 'role', e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              >
                <option value="member">User</option>
                <option value="admin">Manager</option>
                <option value="viewer">Viewer</option>
              </select>
              {invites.length > 1 && (
                <button
                  onClick={() => removeInvite(invite.id)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={addInvite}
          className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add another invitation
        </button>
      </div>

      <div className="border-t pt-8 mb-8">
        <h2 className="font-medium mb-4">Or share an invite link</h2>
        <p className="text-sm text-gray-600 mb-4">
          Anyone with this link can request to join your organization.
        </p>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={inviteLink}
            readOnly
            className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-600"
          />
          <button
            onClick={handleCopyLink}
            className="px-4 py-2 bg-white border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors flex items-center gap-2"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'COPIED' : 'COPY'}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => router.push('/dashboard/members')}
          className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSendInvites}
          disabled={isInviting}
          className={cn(
            "px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium transition-colors",
            isInviting ? "opacity-50 cursor-not-allowed" : "hover:bg-purple-700"
          )}
        >
          {isInviting ? 'Sending...' : 'Send Invitations'}
        </button>
      </div>
    </div>
  )
}
