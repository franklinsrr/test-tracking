/**
 * Activities Cache Manager
 * 
 * Centralized cache management for activities data with proper prefetching,
 * invalidation, and consistency guarantees.
 */

import { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { CategorizedActivities } from '@/lib/hooks/use-activities'

/**
 * Cache key generator for activities
 * Ensures consistent cache keys across the application
 */
export const createActivitiesCacheKey = (
  organizationId: string,
  startDate: Date,
  endDate: Date
): string[] => [
  'activities',
  organizationId,
  startDate.toISOString(),
  endDate.toISOString()
]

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

/**
 * Data fetcher function
 */
export const fetchActivitiesData = async (
  organizationId: string,
  startDate: Date,
  endDate: Date
): Promise<CategorizedActivities> => {
  const supabase = createClient()

  console.log('🔄 Fetching activities data:', {
    organizationId,
    dateRange: `${startDate.toISOString()} - ${endDate.toISOString()}`
  })

  // Fetch activity logs grouped by app
  const { data, error } = await supabase
    .from('activity_logs')
    .select('app_name, duration, category, start_time')
    .eq('organization_id', organizationId)
    .gte('start_time', startDate.toISOString())
    .lte('start_time', endDate.toISOString())
    .order('duration', { ascending: false })

  if (error) {
    console.error('❌ Supabase query error:', error)
    throw new Error(`Failed to fetch activities: ${error.message}`)
  }

  console.log('✅ Activities query result:', {
    resultCount: data?.length || 0,
    sampleData: data?.slice(0, 3)
  })

  // Group by application and calculate totals
  const appTotals = new Map<string, { 
    duration: number
    category: string
    lastUsed: string 
  }>()

  data?.forEach(log => {
    const existing = appTotals.get(log.app_name) || { 
      duration: 0, 
      category: log.category || 'neutral',
      lastUsed: ''
    }
    
    appTotals.set(log.app_name, {
      duration: existing.duration + (log.duration || 0),
      category: log.category || existing.category,
      lastUsed: log.start_time || existing.lastUsed
    })
  })

  // Convert to categorized structure
  const categorizedApps: CategorizedActivities = {
    focus: [],
    other: [],
    neutral: [],
    distracting: []
  }

  appTotals.forEach((data, appName) => {
    const uiCategory = CATEGORY_MAPPING[data.category as keyof typeof CATEGORY_MAPPING] || 'neutral'
    
    const activity = {
      id: `${appName}-${data.lastUsed}`,
      appName,
      duration: data.duration,
      category: uiCategory
    }

    categorizedApps[uiCategory].push(activity)
  })

  // Sort each category by duration (highest first)
  Object.keys(categorizedApps).forEach(category => {
    categorizedApps[category as keyof CategorizedActivities].sort(
      (a, b) => b.duration - a.duration
    )
  })

  return categorizedApps
}

/**
 * Activities Cache Manager Class
 */
export class ActivitiesCacheManager {
  private static instance: ActivitiesCacheManager
  private prefetchPromises = new Map<string, Promise<CategorizedActivities>>()

  static getInstance(): ActivitiesCacheManager {
    if (!ActivitiesCacheManager.instance) {
      ActivitiesCacheManager.instance = new ActivitiesCacheManager()
    }
    return ActivitiesCacheManager.instance
  }

  /**
   * Get cache key for activities
   */
  getCacheKey(organizationId: string, startDate: Date, endDate: Date): string[] {
    return createActivitiesCacheKey(organizationId, startDate, endDate)
  }

  /**
   * Prefetch activities data and store in cache
   */
  async prefetch(
    organizationId: string, 
    startDate: Date, 
    endDate: Date,
    options: { force?: boolean } = {}
  ): Promise<CategorizedActivities> {
    const cacheKey = this.getCacheKey(organizationId, startDate, endDate)
    const promiseKey = cacheKey.join(':')

    // Check if we already have this data cached (unless force is true)
    if (!options.force) {
      // Check SWR cache first
      const cached = mutate(cacheKey)
      if (cached && typeof cached.then !== 'function') {
        console.log('📦 Using cached activities data')
        return cached as CategorizedActivities
      }
    }

    // Check if we're already fetching this data
    const existingPromise = this.prefetchPromises.get(promiseKey)
    if (existingPromise) {
      console.log('⏳ Waiting for existing prefetch request')
      return existingPromise
    }

    // Start new fetch
    console.log('🚀 Starting activities prefetch:', { organizationId, startDate, endDate })
    
    const fetchPromise = fetchActivitiesData(organizationId, startDate, endDate)
      .then(data => {
        // Store in SWR cache
        mutate(cacheKey, data, false)
        console.log('💾 Cached activities data with key:', cacheKey)
        
        // Clean up promise tracking
        this.prefetchPromises.delete(promiseKey)
        
        return data
      })
      .catch(error => {
        // Clean up promise tracking on error
        this.prefetchPromises.delete(promiseKey)
        console.error('❌ Prefetch failed:', error)
        throw error
      })

    // Track the promise to avoid duplicate requests
    this.prefetchPromises.set(promiseKey, fetchPromise)

    return fetchPromise
  }

  /**
   * Invalidate cached activities data
   */
  async invalidate(organizationId: string, startDate: Date, endDate: Date): Promise<void> {
    const cacheKey = this.getCacheKey(organizationId, startDate, endDate)
    console.log('🗑️ Invalidating cache for:', cacheKey)
    await mutate(cacheKey)
  }

  /**
   * Invalidate all activities cache for an organization
   */
  async invalidateAll(organizationId: string): Promise<void> {
    console.log('🗑️ Invalidating all activities cache for org:', organizationId)
    // This is a bit tricky with SWR - we'd need to track all keys
    // For now, we'll rely on the real-time subscriptions to handle this
    await mutate(
      key => Array.isArray(key) && key[0] === 'activities' && key[1] === organizationId
    )
  }

  /**
   * Warm up cache for common date ranges
   */
  async warmUpCache(organizationId: string): Promise<void> {
    const now = new Date()
    
    // Current month
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    
    // Previous month
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    console.log('🔥 Warming up cache for organization:', organizationId)

    try {
      // Prefetch current month (priority)
      await this.prefetch(organizationId, currentMonthStart, currentMonthEnd)
      
      // Prefetch previous month (background)
      this.prefetch(organizationId, prevMonthStart, prevMonthEnd).catch(error => {
        console.warn('⚠️ Background prefetch failed for previous month:', error)
      })
    } catch (error) {
      console.error('❌ Cache warm-up failed:', error)
    }
  }

  /**
   * Check if data is cached
   */
  isCached(organizationId: string, startDate: Date, endDate: Date): boolean {
    const cacheKey = this.getCacheKey(organizationId, startDate, endDate)
    // This is a simple check - SWR doesn't expose cache directly
    // In practice, the hook will handle this through SWR's caching
    return this.prefetchPromises.has(cacheKey.join(':'))
  }
}

/**
 * Singleton instance
 */
export const activitiesCache = ActivitiesCacheManager.getInstance()

/**
 * Utility functions for external use
 */
export const activitiesCacheUtils = {
  /**
   * Prefetch activities for a date range
   */
  prefetch: (organizationId: string, startDate: Date, endDate: Date) =>
    activitiesCache.prefetch(organizationId, startDate, endDate),

  /**
   * Invalidate cache for a date range
   */
  invalidate: (organizationId: string, startDate: Date, endDate: Date) =>
    activitiesCache.invalidate(organizationId, startDate, endDate),

  /**
   * Warm up cache for common date ranges
   */
  warmUp: (organizationId: string) =>
    activitiesCache.warmUpCache(organizationId),

  /**
   * Get cache key for activities
   */
  getCacheKey: (organizationId: string, startDate: Date, endDate: Date) =>
    activitiesCache.getCacheKey(organizationId, startDate, endDate)
}
