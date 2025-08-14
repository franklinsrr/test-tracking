'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Edit, CreditCard, LogOut, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User } from '@supabase/supabase-js'

interface OrganizationClientProps {
  user: User
  profile: {
    role: string | null
    organization_id: string
  }
  organization: {
    id: string
    name: string
    industry: string | null
    address: string | null
    logo_url: string | null
    start_week_on: string | null
    timezone: string | null
  }
}

/**
 * Organization Client Component
 * 
 * Features:
 * - Organization list view with ACTIVE/ARCHIVED tabs
 * - Organization card with logo, name, and actions
 * - Dropdown menu for organization actions
 */
export function OrganizationClient({ user, profile, organization }: OrganizationClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active')

  /**
   * Get organization initials from name
   */
  const getOrganizationInitials = () => {
    return organization.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  /**
   * Handle navigation to edit page
   */
  const handleEditOrganization = () => {
    router.push('/organization/edit')
  }

  /**
   * Handle manage billing navigation
   */
  const handleManageBilling = () => {
    router.push('/organization/billing')
  }

  /**
   * Handle leave organization
   */
  const handleLeaveOrganization = () => {
    // TODO: Implement leave organization functionality
    alert('Leave organization functionality coming soon...')
  }

  /**
   * Handle cancel subscription
   */
  const handleCancelSubscription = () => {
    // TODO: Implement cancel subscription functionality
    alert('Cancel subscription functionality coming soon...')
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Organization</h1>
        
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('active')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'active'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              ACTIVE (1)
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'archived'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              ARCHIVED (0)
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {/* Organization Table Header */}
          <div className="bg-gray-50 rounded-t-lg px-6 py-3 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Name</span>
              <span className="text-sm font-medium text-gray-700">Actions</span>
            </div>
          </div>

          {/* Organization Row */}
          <div className="bg-white rounded-b-lg border border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Organization Info */}
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  {organization.logo_url ? (
                    <AvatarImage src={organization.logo_url} alt={organization.name} />
                  ) : (
                    <AvatarFallback className="bg-purple-600 text-white font-semibold">
                      {getOrganizationInitials()}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <h3 className="font-medium text-gray-900">{organization.name}</h3>
                  <p className="text-sm text-gray-500">www.tudashboard.com</p>
                </div>
              </div>

              {/* Actions Dropdown */}
              <div className="relative">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2"
                    >
                      Actions
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem 
                      onClick={handleEditOrganization}
                      className="cursor-pointer"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      <span>Edit</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem 
                      onClick={handleManageBilling}
                      className="cursor-pointer"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      <span>Manage billing</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem 
                      onClick={handleLeaveOrganization}
                      className="cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Leave</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem 
                      onClick={handleCancelSubscription}
                      className="cursor-pointer text-red-600 focus:text-red-600"
                    >
                      <X className="mr-2 h-4 w-4" />
                      <span>Cancel subscription</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'archived' && (
        <div className="text-center py-12">
          <p className="text-gray-500">No archived organizations</p>
        </div>
      )}
    </div>
  )
}
