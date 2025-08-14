'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import useSWR, { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import { useOrganization } from '@/lib/supabase/hooks'
import { toast } from 'sonner'
import { 
  createActivitiesCacheKey, 
  fetchActivitiesData 
} from '@/lib/cache/activities-cache'

/**
 * App activity data structure
 */
export interface AppActivity {
  id: string
  appName: string
  iconUrl?: string
  duration: number
  category: 'focus' | 'other' | 'neutral' | 'distracting'
}

/**
 * Categorized activities structure
 */
export interface CategorizedActivities {
  focus: AppActivity[]
  other: AppActivity[]
  neutral: AppActivity[]
  distracting: AppActivity[]
}

/**
 * Category totals
 */
export interface CategoryTotals {
  focus: number
  other: number
  neutral: number
  distracting: number
  total: number
}

/**
 * Hook options
 */
interface UseActivitiesOptions {
  dateRange?: {
    start: Date
    end: Date
  }
  refreshInterval?: number
  realtimeEnabled?: boolean
}

/**
 * Hook return type
 */
interface UseActivitiesReturn {
  activities: CategorizedActivities
  isLoading: boolean
  error: Error | null
  totals: CategoryTotals
  moveActivity: (appName: string, targetCategory: string) => Promise<void>
  refreshActivities: () => Promise<void>
  isMoving: boolean
}

/**
 * Category mapping between UI and database
 */
const CATEGORY_MAPPING = {
  focus_work: 'focus',
  other_work: 'other',
  neutral: 'neutral',
  personal: 'distracting',
  distracting: 'distracting'
} as const

const REVERSE_CATEGORY_MAPPING = {
  focus: 'focus_work',
  other: 'other_work',
  neutral: 'neutral',
  distracting: 'personal'
} as const

/**
 * Custom hook for managing activities data
 */
export function useActivities(options: UseActivitiesOptions = {}): UseActivitiesReturn {
  const {
    dateRange,
    refreshInterval = 30000, // 30 seconds
    realtimeEnabled = true
  } = options

  const { organization } = useOrganization()
  const [isMoving, setIsMoving] = useState(false)
  const [realtimeSubscription, setRealtimeSubscription] = useState<any>(null)

  // Default date range to current month
  const defaultDateRange = useMemo(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return { start, end }
  }, [])

  const currentDateRange = dateRange || defaultDateRange

  // SWR key for caching - use centralized cache key generator
  const swrKey = organization?.id 
    ? createActivitiesCacheKey(
        organization.id,
        currentDateRange.start,
        currentDateRange.end
      )
    : null

  // SWR data fetching with centralized fetcher
  const {
    data: activities = { focus: [], other: [], neutral: [], distracting: [] },
    error,
    isLoading,
    mutate: mutateActivities
  } = useSWR(
    swrKey,
    () => fetchActivitiesData(organization!.id, currentDateRange.start, currentDateRange.end),
    {
      refreshInterval,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 10000, // 10 seconds
      errorRetryCount: 3,
      errorRetryInterval: 5000,
      onError: (error) => {
        console.error('Error fetching activities:', error)
        toast.error('Failed to load activities')
      }
    }
  )

  // Calculate category totals
  const totals = useMemo((): CategoryTotals => {
    const focus = activities.focus.reduce((sum, app) => sum + app.duration, 0)
    const other = activities.other.reduce((sum, app) => sum + app.duration, 0)
    const neutral = activities.neutral.reduce((sum, app) => sum + app.duration, 0)
    const distracting = activities.distracting.reduce((sum, app) => sum + app.duration, 0)
    
    return {
      focus,
      other,
      neutral,
      distracting,
      total: focus + other + neutral + distracting
    }
  }, [activities])

  /**
   * Move activity to different category
   */
  const moveActivity = useCallback(async (
    appName: string, 
    targetCategory: string
  ): Promise<void> => {
    if (!organization?.id) {
      toast.error('Organization not found')
      return
    }

    setIsMoving(true)

    try {
      // Find the app in current activities
      let sourceCategory = ''
      let appToMove: AppActivity | null = null

      for (const [category, apps] of Object.entries(activities)) {
        const app = apps.find((a: AppActivity) => a.appName === appName)
        if (app) {
          sourceCategory = category
          appToMove = app
          break
        }
      }

      if (!appToMove) {
        throw new Error('App not found in current activities')
      }

      // Don't do optimistic updates - let the UI wait for the actual update
      // This prevents the janky back-and-forth movement

      // Get all activity IDs for this app in the date range
      const supabase = createClient()
      const { data: activityIds, error: fetchError } = await supabase
        .from('activity_logs')
        .select('id')
        .eq('organization_id', organization.id)
        .eq('app_name', appName)
        .gte('start_time', currentDateRange.start.toISOString())
        .lte('start_time', currentDateRange.end.toISOString())

      if (fetchError) throw fetchError

      if (!activityIds || activityIds.length === 0) {
        toast.error('No activities found for this app')
        return
      }

      // Update each activity via API
      const targetDbCategory = REVERSE_CATEGORY_MAPPING[targetCategory as keyof typeof REVERSE_CATEGORY_MAPPING]
      const updatePromises = activityIds.map(activity => 
        fetch('/api/activities/categorize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            activityId: activity.id,
            newCategory: targetDbCategory
          })
        })
      )

      const responses = await Promise.all(updatePromises)
      
      // Check if all requests were successful
      const failedUpdates = responses.filter(response => !response.ok)
      if (failedUpdates.length > 0) {
        // Log the errors for debugging
        for (const response of failedUpdates) {
          const errorData = await response.json()
          console.error('Category update failed:', errorData)
        }
        throw new Error(`Failed to update ${failedUpdates.length} activities`)
      }

      // Revalidate data to ensure consistency
      await mutateActivities()
      
      toast.success(`Moved ${appName} to ${targetCategory}`)
    } catch (error) {
      console.error('Error moving activity:', error)
      toast.error('Failed to update category')
      
      // Revert optimistic update on error
      await mutateActivities()
    } finally {
      setIsMoving(false)
    }
  }, [organization?.id, activities, currentDateRange, mutateActivities])

  /**
   * Refresh activities data
   */
  const refreshActivities = useCallback(async () => {
    await mutateActivities()
  }, [mutateActivities])

  /**
   * Set up real-time subscription
   */
  useEffect(() => {
    if (!realtimeEnabled || !organization?.id) return

    const supabase = createClient()
    
    const subscription = supabase
      .channel(`activity_logs:${organization.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'activity_logs',
          filter: `organization_id=eq.${organization.id}`
        },
        (payload) => {
          console.log('Real-time update:', payload)
          // Refresh data when changes are detected
          mutateActivities()
        }
      )
      .subscribe()

    setRealtimeSubscription(subscription)

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [realtimeEnabled, organization?.id, mutateActivities])

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (realtimeSubscription) {
        realtimeSubscription.unsubscribe()
      }
    }
  }, [realtimeSubscription])

  /**
   * Invalidate cache when date range changes
   */
  useEffect(() => {
    if (swrKey) {
      mutate(swrKey)
    }
  }, [swrKey])

  return {
    activities,
    isLoading: isLoading && !(activities.focus.length || activities.other.length || activities.neutral.length || activities.distracting.length),
    error: error || null,
    totals,
    moveActivity,
    refreshActivities,
    isMoving
  }
}

/**
 * Export utility functions for external use
 * Note: These are now deprecated in favor of the centralized cache manager
 */
export const activitiesUtils = {
  /**
   * Get SWR cache key for activities
   */
  getCacheKey: (organizationId: string, startDate: Date, endDate: Date) => 
    createActivitiesCacheKey(organizationId, startDate, endDate),

  /**
   * Manually invalidate activities cache
   */
  invalidateCache: (organizationId: string, startDate: Date, endDate: Date) => {
    const key = createActivitiesCacheKey(organizationId, startDate, endDate)
    return mutate(key)
  },

  /**
   * Pre-fetch activities for a date range
   */
  prefetch: (organizationId: string, startDate: Date, endDate: Date) => {
    const key = createActivitiesCacheKey(organizationId, startDate, endDate)
    return mutate(key, () => fetchActivitiesData(organizationId, startDate, endDate))
  }
}
