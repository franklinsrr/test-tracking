/**
 * Data Prefetch Provider
 * 
 * Orchestrates background data prefetching for optimal user experience.
 * Automatically prefetches critical data after user authentication.
 */

'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useOrganization } from '@/lib/supabase/hooks'
import { activitiesCacheUtils } from '@/lib/cache/activities-cache'

interface DataPrefetchContextType {
  isPrefetching: boolean
  prefetchStatus: {
    activities: 'idle' | 'loading' | 'success' | 'error'
  }
  triggerPrefetch: () => Promise<void>
}

const DataPrefetchContext = createContext<DataPrefetchContextType | undefined>(undefined)

export function useDataPrefetch() {
  const context = useContext(DataPrefetchContext)
  if (!context) {
    throw new Error('useDataPrefetch must be used within DataPrefetchProvider')
  }
  return context
}

interface DataPrefetchProviderProps {
  children: React.ReactNode
  autoStart?: boolean
  delay?: number
}

export function DataPrefetchProvider({ 
  children, 
  autoStart = true, 
  delay = 1500 
}: DataPrefetchProviderProps) {
  const { organization } = useOrganization()
  const [isPrefetching, setIsPrefetching] = useState(false)
  const [prefetchStatus, setPrefetchStatus] = useState({
    activities: 'idle' as const
  })

  /**
   * Trigger prefetch for all critical data
   */
  const triggerPrefetch = async () => {
    if (!organization?.id || isPrefetching) return

    console.log('🚀 Starting data prefetch for organization:', organization.id)
    setIsPrefetching(true)
    setPrefetchStatus({ activities: 'loading' })

    try {
      // Prefetch activities data (current + previous month)
      await activitiesCacheUtils.warmUp(organization.id)
      
      setPrefetchStatus({ activities: 'success' })
      console.log('✅ Data prefetch completed successfully')
    } catch (error) {
      console.error('❌ Data prefetch failed:', error)
      setPrefetchStatus({ activities: 'error' })
    } finally {
      setIsPrefetching(false)
    }
  }

  /**
   * Auto-start prefetching after authentication
   */
  useEffect(() => {
    if (!autoStart || !organization?.id) return

    console.log('⏰ Scheduling data prefetch in', delay, 'ms')
    const timeoutId = setTimeout(() => {
      triggerPrefetch()
    }, delay)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [organization?.id, autoStart, delay])

  /**
   * Reset status when organization changes
   */
  useEffect(() => {
    if (organization?.id) {
      setPrefetchStatus({ activities: 'idle' })
    }
  }, [organization?.id])

  const value: DataPrefetchContextType = {
    isPrefetching,
    prefetchStatus,
    triggerPrefetch
  }

  return (
    <DataPrefetchContext.Provider value={value}>
      {children}
    </DataPrefetchContext.Provider>
  )
}

/**
 * Hook to get prefetch status for specific data types
 */
export function usePrefetchStatus() {
  const { prefetchStatus } = useDataPrefetch()
  
  return {
    isActivitiesPrefetched: prefetchStatus.activities === 'success',
    isActivitiesPrefetching: prefetchStatus.activities === 'loading',
    activitiesStatus: prefetchStatus.activities
  }
}
