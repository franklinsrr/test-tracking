'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MoreVertical, Globe, Building2, CreditCard, LogOut, XCircle } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { leaveOrganization, cancelSubscription } from './actions'

interface Organization {
  id: string
  name: string
  website: string | null
  created_at: string
  subscription_status?: string
  subscription_plan?: string
}

interface OrganizationsClientProps {
  organization: Organization
  userRole: string
  userEmail: string
}

export default function OrganizationsClient({ 
  organization, 
  userRole, 
  userEmail 
}: OrganizationsClientProps) {
  const router = useRouter()
  const [showLeaveDialog, setShowLeaveDialog] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  const handleAddOrganization = () => {
    toast.error('Leave current organization first')
  }

  const handleEditOrganization = () => {
    router.push('/dashboard/organizations/edit')
  }

  const handleManageBilling = () => {
    router.push('/dashboard/organizations/billing')
  }

  const handleLeaveOrganization = async () => {
    setIsLeaving(true)
    try {
      const result = await leaveOrganization()
      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success('Successfully left organization')
        router.push('/onboarding')
      }
    } catch (error) {
      toast.error('Failed to leave organization')
    } finally {
      setIsLeaving(false)
      setShowLeaveDialog(false)
    }
  }

  const handleCancelSubscription = async () => {
    setIsCancelling(true)
    try {
      const result = await cancelSubscription()
      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success('Subscription cancelled successfully')
        router.refresh()
      }
    } catch (error) {
      toast.error('Failed to cancel subscription')
    } finally {
      setIsCancelling(false)
      setShowCancelDialog(false)
    }
  }

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  return (
    <>
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full max-w-[400px] grid-cols-2">
          <TabsTrigger value="active">
            ACTIVE (1)
          </TabsTrigger>
          <TabsTrigger value="archived">
            ARCHIVED (0)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4 mt-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {getInitial(organization.name)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {organization.name}
                  </h3>
                  {organization.website && (
                    <a 
                      href={organization.website.startsWith('http') ? organization.website : `https://${organization.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-500 hover:text-purple-600 flex items-center gap-1 mt-1"
                    >
                      <Globe className="w-3 h-3" />
                      {organization.website}
                    </a>
                  )}
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {(userRole === 'owner' || userRole === 'admin') && (
                    <>
                      <DropdownMenuItem onClick={handleEditOrganization}>
                        <Building2 className="mr-2 h-4 w-4" />
                        Edit organization
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleManageBilling}>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Manage billing
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem 
                    onClick={() => setShowLeaveDialog(true)}
                    className="text-red-600 focus:text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Leave organization
                  </DropdownMenuItem>
                  {userRole === 'owner' && (
                    <DropdownMenuItem 
                      onClick={() => setShowCancelDialog(true)}
                      className="text-red-600 focus:text-red-600"
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancel subscription
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="archived" className="space-y-4 mt-6">
          <div className="text-center py-12 text-gray-500">
            No archived organizations
          </div>
        </TabsContent>
      </Tabs>

      {/* Leave Organization Dialog */}
      <Dialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave {organization.name}?</DialogTitle>
            <DialogDescription>
              Are you sure you want to leave this organization? 
              {userRole === 'owner' && (
                <span className="block mt-2 font-semibold text-red-600">
                  Warning: As the owner, leaving will transfer ownership to another admin or delete the organization if no admins exist.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowLeaveDialog(false)}
              disabled={isLeaving}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleLeaveOrganization}
              disabled={isLeaving}
            >
              {isLeaving ? 'Leaving...' : 'Leave Organization'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Subscription Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription? This action will:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Stop all billing at the end of your current period</li>
                <li>Disable premium features when the period ends</li>
                <li>Keep your data accessible but read-only</li>
              </ul>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCancelDialog(false)}
              disabled={isCancelling}
            >
              Keep Subscription
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelSubscription}
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Subscription'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
