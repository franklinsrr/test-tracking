'use client'

import { useState, useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Select from '@radix-ui/react-select'
import { X, ChevronDown } from 'lucide-react'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { createClient } from '@/lib/supabase/client'
import { useOrganization } from '@/lib/supabase/hooks'
import { toast } from 'sonner'

/**
 * Category options for the select dropdown
 */
const CATEGORY_OPTIONS = [
  { value: 'uncategorized', label: 'Unclassified', dbValue: null },
  { value: 'focus', label: 'Focus Work', dbValue: 'focus_work' },
  { value: 'other', label: 'Other Work', dbValue: 'other_work' },
  { value: 'neutral', label: 'Neutral', dbValue: 'neutral' },
  { value: 'distracting', label: 'Distracting', dbValue: 'personal' }
]

/**
 * App data structure for categorization
 */
interface AppForCategorization {
  id: string
  appName: string
  iconUrl?: string
  duration: number
  currentCategory: string
}

interface UncategorizedModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategorized?: () => void
}

/**
 * Get the first letter for icon fallback
 */
const getIconLetter = (name: string) => {
  return name.charAt(0).toUpperCase()
}

/**
 * Get a color for the icon background
 */
const getIconColor = (name: string) => {
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-indigo-500',
    'bg-pink-500',
    'bg-orange-500'
  ]
  const index = name.length % colors.length
  return colors[index]
}

/**
 * Format duration in human-readable format
 */
const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`
  } else {
    return `${secs}s`
  }
}

/**
 * UncategorizedModal Component
 * 
 * Modal for reviewing and categorizing all apps/URLs
 */
export function UncategorizedModal({ open, onOpenChange, onCategorized }: UncategorizedModalProps) {
  const [apps, setApps] = useState<AppForCategorization[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  
  const { organization } = useOrganization()
  const supabase = createClient()

  /**
   * Fetch uncategorized apps
   */
  const fetchUncategorizedApps = async () => {
    if (!organization?.id) return

    try {
      setLoading(true)
      
      // Fetch ALL apps so users can review and change any category
      const { data, error } = await supabase
        .from('activity_logs')
        .select('app_name, duration, category')
        .eq('organization_id', organization.id)
        .order('duration', { ascending: false })

      if (error) throw error

      // Group by app name and sum durations
      const appMap = new Map<string, { duration: number, category: string | null }>()
      
      data?.forEach(log => {
        const existing = appMap.get(log.app_name)
        if (existing) {
          existing.duration += log.duration || 0
        } else {
          appMap.set(log.app_name, {
            duration: log.duration || 0,
            category: log.category
          })
        }
      })

      // Convert to array format  
      const allApps: AppForCategorization[] = Array.from(appMap.entries()).map(
        ([appName, data]) => {
          // Map database category to display value
          let currentCategory = 'uncategorized'
          if (data.category) {
            const categoryOption = CATEGORY_OPTIONS.find(opt => opt.dbValue === data.category)
            currentCategory = categoryOption?.value || 'uncategorized'
          }
          
          return {
            id: appName,
            appName,
            duration: data.duration,
            currentCategory
          }
        }
      )

      setApps(allApps)
    } catch (error) {
      console.error('Error fetching apps:', error)
      toast.error('Failed to load apps')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Handle category change for an app
   */
  const handleCategoryChange = async (appName: string, newCategory: string) => {
    if (!organization?.id) return

    setSaving(appName)

    try {
      const categoryOption = CATEGORY_OPTIONS.find(opt => opt.value === newCategory)
      if (!categoryOption) return
      
      console.log('Updating category:', { 
        appName, 
        newCategory, 
        dbValue: categoryOption.dbValue
      })

      // Get all activity IDs for this app to update them via API
      const { data: activityLogs, error: fetchError } = await supabase
        .from('activity_logs')
        .select('id')
        .eq('organization_id', organization.id)
        .eq('app_name', appName)

      if (fetchError) {
        console.error('Error fetching activity logs:', fetchError)
        throw fetchError
      }

      console.log('Found activity logs:', activityLogs)

      if (!activityLogs || activityLogs.length === 0) {
        toast.error('No activities found for this app')
        return
      }

      // Update each activity via API
      const updatePromises = activityLogs.map(activity => 
        fetch('/api/activities/categorize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            activityId: activity.id,
            newCategory: categoryOption.dbValue
          })
        })
      )

      const responses = await Promise.all(updatePromises)
      
      // Check if all requests were successful
      const failedUpdates = responses.filter(response => !response.ok)
      if (failedUpdates.length > 0) {
        // Log the errors for debugging
        for (const response of failedUpdates) {
          try {
            const errorData = await response.json()
            console.error('Category update failed:', errorData)
          } catch (e) {
            console.error('Failed to parse error response')
          }
        }
        throw new Error(`Failed to update ${failedUpdates.length} activities`)
      }

      // Update the app's category in the list
      setApps(prev => prev.map(app => 
        app.appName === appName 
          ? { ...app, currentCategory: newCategory }
          : app
      ))
      toast.success(`${appName} categorized as ${categoryOption.label}`)

      // Trigger callback if provided
      onCategorized?.()
    } catch (error) {
      console.error('Error updating category:', error)
      toast.error('Failed to update category')
    } finally {
      setSaving(null)
    }
  }

  // Fetch apps when modal opens
  useEffect(() => {
    if (open) {
      fetchUncategorizedApps()
    }
  }, [open])

  return (
    <>
      {/* Desktop Modal */}
      <div className="hidden lg:block">
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            {/* Backdrop */}
            <Dialog.Overlay className="fixed inset-0 bg-gray-900/20 backdrop-blur-[2px] z-40" />
          
          {/* Modal */}
          <Dialog.Content className="hidden lg:block fixed left-[50%] top-[50%] z-50 h-[90vh] w-[90vw] max-w-2xl translate-x-[-50%] translate-y-[-50%] bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <Dialog.Title className="text-xl font-semibold text-gray-900">
                  Sort & Classify Apps
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </Dialog.Close>
              </div>

              {/* Description */}
              <div className="px-6 py-4 border-b border-gray-100">
                <p className="text-gray-600">
                  Review and assign classification to your apps and activities. Changes will be reflected immediately in your dashboard.
                </p>
              </div>

              {/* App List */}
              <div className="flex-1 overflow-y-auto p-6">
                <AppsList 
                  loading={loading}
                  apps={apps}
                  saving={saving}
                  onCategoryChange={handleCategoryChange}
                  isMobile={false}
                />
              </div>
            </div>
          </Dialog.Content>
                  </Dialog.Portal>
        </Dialog.Root>
      </div>

      {/* Mobile Bottom Sheet */}
      <div className="lg:hidden">
        <BottomSheet
          isOpen={open}
          onClose={() => onOpenChange(false)}
          title="Sort & Classify Apps"
          maxHeight="max-h-[85vh]"
        >
        {/* Description */}
        <div className="px-6 py-4 border-b border-gray-100">
          <p className="text-gray-600 text-sm">
            Review and assign classification to your apps and activities.
          </p>
        </div>

        {/* App List */}
        <div className="p-6">
          <AppsList 
            loading={loading}
            apps={apps}
            saving={saving}
            onCategoryChange={handleCategoryChange}
            isMobile={true}
          />
        </div>
              </BottomSheet>
      </div>
    </>
  )
}

/**
 * Apps List Component (shared between desktop and mobile)
 */
function AppsList({
  loading,
  apps,
  saving,
  onCategoryChange,
  isMobile
}: {
  loading: boolean
  apps: AppForCategorization[]
  saving: string | null
  onCategoryChange: (appName: string, category: string) => void
  isMobile: boolean
}) {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg animate-pulse">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-20" />
            </div>
            {!isMobile && (
              <>
                <div className="w-36 h-10 bg-gray-200 rounded-lg" />
                <div className="w-36 h-10 bg-gray-200 rounded-lg" />
              </>
            )}
            {isMobile && <div className="w-24 h-8 bg-gray-200 rounded-lg" />}
          </div>
        ))}
      </div>
    )
  }

  if (apps.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No activities found!</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {apps.map((app) => (
        <div
          key={app.id}
          className={`flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors ${
            isMobile ? 'flex-col space-y-2' : ''
          }`}
        >
          {/* App Info Row */}
          <div className={`flex items-center gap-4 ${isMobile ? 'w-full' : 'flex-1'}`}>
            {/* App Icon */}
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold ${
                app.iconUrl ? '' : getIconColor(app.appName)
              }`}
            >
              {app.iconUrl ? (
                <img
                  src={app.iconUrl}
                  alt={app.appName}
                  className="w-full h-full rounded-lg"
                />
              ) : (
                getIconLetter(app.appName)
              )}
            </div>

            {/* App Info */}
            <div className="flex-1">
              <div className={`font-medium text-gray-900 ${isMobile ? 'text-sm' : ''}`}>
                {app.appName}
              </div>
              <div className="text-sm text-gray-500">{formatDuration(app.duration)}</div>
            </div>
          </div>

          {/* Category Selection */}
          {isMobile ? (
            // Mobile: Single dropdown
            <div className="w-full">
              <Select.Root
                onValueChange={(value) => onCategoryChange(app.appName, value)}
                disabled={saving === app.appName}
              >
                <Select.Trigger
                  className="w-full inline-flex items-center justify-between px-4 py-3 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50"
                  aria-label="Select category"
                >
                  <Select.Value placeholder="Choose category" />
                  <Select.Icon>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </Select.Icon>
                </Select.Trigger>

                <Select.Portal>
                  <Select.Content className="overflow-hidden bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <Select.Viewport className="p-1">
                      {CATEGORY_OPTIONS.filter(opt => opt.value !== 'uncategorized').map((option) => (
                        <Select.Item
                          key={option.value}
                          value={option.value}
                          className="relative flex items-center px-3 py-2 text-sm rounded-md hover:bg-purple-50 focus:bg-purple-50 outline-none select-none cursor-pointer data-[state=checked]:bg-purple-100"
                        >
                          <Select.ItemText>{option.label}</Select.ItemText>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </div>
          ) : (
            // Desktop: Single dropdown showing current category
            <Select.Root
              value={app.currentCategory}
              onValueChange={(value) => onCategoryChange(app.appName, value)}
              disabled={saving === app.appName}
            >
              <Select.Trigger
                className="inline-flex items-center justify-between px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent w-48 disabled:opacity-50"
                aria-label="Select category"
              >
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </Select.Icon>
              </Select.Trigger>

              <Select.Portal>
                <Select.Content className="overflow-hidden bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <Select.Viewport className="p-1">
                    {CATEGORY_OPTIONS.map((option) => (
                      <Select.Item
                        key={option.value}
                        value={option.value}
                        className="relative flex items-center px-3 py-2 text-sm rounded-md hover:bg-purple-50 focus:bg-purple-50 outline-none select-none cursor-pointer data-[state=checked]:bg-purple-100"
                      >
                        <Select.ItemText>{option.label}</Select.ItemText>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          )}
        </div>
      ))}
    </div>
  )
}
