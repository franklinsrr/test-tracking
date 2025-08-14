'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CategoryColumn } from '@/components/ui/category-column'
// import { MobileCategoryTabs } from '@/components/apps/mobile-category-tabs'
import { UncategorizedModal } from '@/components/apps/uncategorized-modal'
import { ManageCategoriesModal } from '@/components/apps/manage-categories-modal'
import { useActivities } from '@/lib/hooks/use-activities'
import { usePrefetchStatus } from '@/lib/providers/data-prefetch-provider'

/**
 * Category configuration
 */
const CATEGORIES = {
  focus: {
    name: 'Focus Work',
    color: 'blue' as const
  },
  other: {
    name: 'Other Work', 
    color: 'cyan' as const
  },
  neutral: {
    name: 'Neutral',
    color: 'gray' as const
  },
  distracting: {
    name: 'Distracting',
    color: 'pink' as const
  }
}

/**
 * Apps & URLs Page Component
 * 
 * Main page for categorizing applications and URLs into productivity categories.
 * Features real-time updates, smooth animations, and database persistence.
 */
export default function AppsPage() {
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  const [uncategorizedModalOpen, setUncategorizedModalOpen] = useState(false)
  const [manageCategoriesModalOpen, setManageCategoriesModalOpen] = useState(false)
  const [activeMobileTab, setActiveMobileTab] = useState<keyof typeof CATEGORIES>('focus')
  const [movingApps, setMovingApps] = useState<Set<string>>(new Set())
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  
  // Get prefetch status
  const { isActivitiesPrefetched, isActivitiesPrefetching } = usePrefetchStatus()
  
  // Calculate date range for selected month
  const dateRange = {
    start: new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1),
    end: new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0)
  }
  
  // Use the activities hook
  const {
    activities,
    isLoading,
    error,
    totals,
    moveActivity,
    refreshActivities,
    isMoving
  } = useActivities({ 
    dateRange,
    realtimeEnabled: true,
    refreshInterval: 30000
  })

  /**
   * Format month/year for display
   */
  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  /**
   * Navigate to previous/next month
   */
  const navigateMonth = (direction: 'prev' | 'next') => {
    setSelectedMonth(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  /**
   * Calculate total time for a category
   */
  const calculateTotalTime = (categoryKey: keyof typeof activities) => {
    return totals[categoryKey] || 0
  }

  /**
   * Handle moving cards between categories
   */
  const handleCardMove = async (cardId: string, direction: 'left' | 'right') => {
    const categoryOrder = ['focus', 'other', 'neutral', 'distracting']
    
    // Find which category the card is currently in
    let currentCategoryKey = ''
    let cardToMove = null
    
    for (const [key, cards] of Object.entries(activities)) {
      const card = cards.find((c: any) => c.id === cardId)
      if (card) {
        currentCategoryKey = key
        cardToMove = card
        break
      }
    }
    
    if (!cardToMove || !currentCategoryKey) return
    
    // Add to moving set to show loading state
    setMovingApps(prev => new Set(prev).add(cardToMove.appName))
    
    // Calculate target category
    const currentIndex = categoryOrder.indexOf(currentCategoryKey)
    let targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1
    
    // Wrap around if needed
    if (targetIndex < 0) targetIndex = categoryOrder.length - 1
    if (targetIndex >= categoryOrder.length) targetIndex = 0
    
    const targetCategoryKey = categoryOrder[targetIndex]
    
    try {
      // Use the hook's moveActivity function
      await moveActivity(cardToMove.appName, targetCategoryKey)
    } finally {
      // Remove from moving set
      setMovingApps(prev => {
        const newSet = new Set(prev)
        newSet.delete(cardToMove.appName)
        return newSet
      })
    }
  }

  /**
   * Handle sorting uncategorized apps
   */
  const handleSortUncategorized = () => {
    setUncategorizedModalOpen(true)
  }

  /**
   * Handle manage categories
   */
  const handleManageCategories = () => {
    setManageCategoriesModalOpen(true)
  }

  // Improved loading logic - only show content when we've actually finished checking the database
  useEffect(() => {
    // Only set hasLoadedOnce to true when we've actually finished loading from the database
    // This prevents showing empty states while still fetching
    if (!hasLoadedOnce && !isLoading) {
      setHasLoadedOnce(true)
    }
  }, [isLoading, hasLoadedOnce])
  
  // Show loading state while we're still checking the database
  // This ensures we never show "No apps in this category" unless we've actually confirmed there's no data
  if (!hasLoadedOnce || isLoading) {
    return (
      <div className="h-full flex flex-col">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
            <div className="h-8 bg-gray-200 rounded w-40 animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse" />
          </div>
          <div className="flex gap-4 mt-6">
            <div className="h-10 bg-gray-200 rounded w-40 animate-pulse" />
            <div className="h-10 bg-gray-200 rounded w-40 animate-pulse" />
          </div>
        </div>
        <div className="hidden lg:block flex-1">
          <div className="grid grid-cols-4 gap-6 h-full min-h-0">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded mb-4 w-3/4" />
                <div className="h-1 bg-gray-200 rounded mb-6" />
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <div key={j} className="h-16 bg-gray-200 rounded" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Classify Apps & URLs
          </h1>
          
          {/* Month Selector */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <span className="text-sm font-medium text-gray-700 min-w-[140px] text-center">
              {formatMonthYear(selectedMonth)}
            </span>
            <button
              onClick={() => navigateMonth('next')}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={selectedMonth >= new Date()}
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Instructions */}
        <p className="hidden lg:block text-gray-600 mb-2">
          Change classification of activities by hovering and clicking "More Details".
        </p>
        <p className="hidden lg:block text-gray-600 mb-6">
          Adjust your activities' productivity score by using the arrows on the left and right of the activity's card.
        </p>
        <p className="lg:hidden text-sm text-gray-600 mb-4">
          Tap cards to move between categories or use swipe gestures.
        </p>

        {/* Action Buttons */}
        <div className="flex gap-2 lg:gap-4">
          <button
            onClick={handleSortUncategorized}
            className="flex-1 lg:flex-none px-3 lg:px-4 py-2 bg-gray-900 text-white rounded-lg text-sm lg:text-base font-medium hover:bg-gray-800 transition-colors"
          >
            Manage classification
          </button>
          <button
            onClick={handleManageCategories}
            className="flex-1 lg:flex-none px-3 lg:px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg text-sm lg:text-base font-medium hover:bg-gray-50 transition-colors"
          >
            Manage categories
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <p className="text-red-600 mb-2">Failed to load activities</p>
            <button
              onClick={refreshActivities}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Desktop Category Columns */}
      {!error && (
        <>
          {/* Mobile View - Category Tabs */}
          <div className="lg:hidden">
            {/* Temporarily using a simple mobile view */}
            <div className="space-y-4">
              <div className="text-center text-gray-500">
                Mobile category tabs coming soon...
              </div>
            </div>
          </div>

          {/* Desktop View - Category Columns */}
          <div className="hidden lg:block flex-1">
            <div className="grid grid-cols-4 gap-6 h-full min-h-0">
                  <CategoryColumn
                    category={CATEGORIES.focus.name}
                    totalTime={calculateTotalTime('focus')}
                    cards={activities.focus}
                    color={CATEGORIES.focus.color}
                    onCardMove={handleCardMove}
                    movingApps={movingApps}
                    isLoading={isLoading}
                  />
                  
                  <CategoryColumn
                    category={CATEGORIES.other.name}
                    totalTime={calculateTotalTime('other')}
                    cards={activities.other}
                    color={CATEGORIES.other.color}
                    onCardMove={handleCardMove}
                    movingApps={movingApps}
                    isLoading={isLoading}
                  />
                  
                  <CategoryColumn
                    category={CATEGORIES.neutral.name}
                    totalTime={calculateTotalTime('neutral')}
                    cards={activities.neutral}
                    color={CATEGORIES.neutral.color}
                    onCardMove={handleCardMove}
                    movingApps={movingApps}
                    isLoading={isLoading}
                  />
                  
                  <CategoryColumn
                    category={CATEGORIES.distracting.name}
                    totalTime={calculateTotalTime('distracting')}
                    cards={activities.distracting}
                    color={CATEGORIES.distracting.color}
                    onCardMove={handleCardMove}
                    movingApps={movingApps}
                    isLoading={isLoading}
                  />
            </div>
          </div>
        </>
      )}

      {/* Uncategorized Modal */}
      <UncategorizedModal
        open={uncategorizedModalOpen}
        onOpenChange={setUncategorizedModalOpen}
        onCategorized={refreshActivities}
      />

      {/* Manage Categories Modal */}
      <ManageCategoriesModal
        open={manageCategoriesModalOpen}
        onOpenChange={setManageCategoriesModalOpen}
        onCategoriesUpdated={refreshActivities}
      />
    </div>
  )
}
