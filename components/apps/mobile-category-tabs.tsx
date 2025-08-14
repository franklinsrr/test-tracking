'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MobileAppActivityCard } from '@/components/apps/mobile-app-activity-card'
import type { CategorizedActivities, CategoryTotals } from '@/lib/hooks/use-activities'

interface MobileCategoryTabsProps {
  categories: Record<string, { name: string; color: string }>
  activities: CategorizedActivities
  totals: CategoryTotals
  activeTab: string
  onTabChange: (tab: string) => void
  onCardMove: (cardId: string, direction: 'left' | 'right') => Promise<void>
  isLoading: boolean
  isMoving: boolean
}

/**
 * Format duration for display
 */
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  } else if (minutes > 0) {
    return `${minutes}m`
  } else {
    return `${seconds}s`
  }
}

/**
 * Get progress percentage for category
 */
const getProgressPercentage = (categoryTotal: number, grandTotal: number): number => {
  if (grandTotal === 0) return 0
  return Math.round((categoryTotal / grandTotal) * 100)
}

/**
 * Get color classes for category
 */
const getColorClasses = (color: string) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-500',
      text: 'text-blue-600',
      border: 'border-blue-500',
      activeBg: 'bg-blue-50'
    },
    cyan: {
      bg: 'bg-cyan-500',
      text: 'text-cyan-600',
      border: 'border-cyan-500',
      activeBg: 'bg-cyan-50'
    },
    gray: {
      bg: 'bg-gray-500',
      text: 'text-gray-600',
      border: 'border-gray-500',
      activeBg: 'bg-gray-50'
    },
    pink: {
      bg: 'bg-pink-500',
      text: 'text-pink-600',
      border: 'border-pink-500',
      activeBg: 'bg-pink-50'
    }
  }
  return colorMap[color as keyof typeof colorMap] || colorMap.gray
}

/**
 * Mobile Category Tabs Component
 * 
 * Provides tabbed interface for mobile devices with swipe support
 */
export function MobileCategoryTabs({
  categories,
  activities,
  totals,
  activeTab,
  onTabChange,
  onCardMove,
  isLoading,
  isMoving
}: MobileCategoryTabsProps) {
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  const categoryKeys = Object.keys(categories)
  const activeIndex = categoryKeys.indexOf(activeTab)
  const activeCategory = categories[activeTab]
  const activeCards = activities[activeTab as keyof CategorizedActivities] || []
  const activeTotal = totals[activeTab as keyof CategoryTotals] || 0
  const colors = getColorClasses(activeCategory?.color || 'gray')

  // Handle swipe gestures for tab navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe && activeIndex < categoryKeys.length - 1) {
      onTabChange(categoryKeys[activeIndex + 1])
    }
    
    if (isRightSwipe && activeIndex > 0) {
      onTabChange(categoryKeys[activeIndex - 1])
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Tab Navigation */}
      <div className="flex-shrink-0 mb-4">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {categoryKeys.map((key) => {
            const category = categories[key]
            const total = totals[key as keyof CategoryTotals] || 0
            const isActive = key === activeTab
            const colors = getColorClasses(category.color)
            
            return (
              <button
                key={key}
                onClick={() => onTabChange(key)}
                className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all duration-200 ${
                  isActive 
                    ? `bg-white shadow-sm ${colors.text}` 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="flex flex-col items-center">
                  <span className="truncate max-w-[60px]">{category.name}</span>
                  <span className="text-xs opacity-75">{formatDuration(total)}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex-shrink-0 mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className={`font-semibold ${colors.text}`}>
            {activeCategory?.name}
          </h3>
          <span className="text-sm text-gray-500">
            {formatDuration(activeTotal)}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${colors.bg}`}
            style={{
              width: `${getProgressPercentage(activeTotal, totals.total)}%`
            }}
          />
        </div>
      </div>

      {/* Content Area */}
      <div 
        className="flex-1 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          {isLoading ? (
            // Loading skeleton
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-14 bg-gray-200 rounded-lg" />
                </div>
              ))}
            </motion.div>
          ) : activeCards.length === 0 ? (
            // Empty state
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center h-40 text-gray-500"
            >
              <div className="text-4xl mb-2">📱</div>
              <p className="text-sm text-center">
                No {activeCategory?.name.toLowerCase()} activities this month
              </p>
            </motion.div>
          ) : (
            // Activity cards
            <motion.div
              key={`${activeTab}-cards`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-3 h-full overflow-y-auto pb-6"
            >
              {activeCards.map((card, index) => (
                <MobileAppActivityCard
                  key={card.id}
                  app={card}
                  index={index}
                  onMoveLeft={() => onCardMove(card.id, 'left')}
                  onMoveRight={() => onCardMove(card.id, 'right')}
                  isMoving={isMoving}
                  canMoveLeft={activeIndex > 0}
                  canMoveRight={activeIndex < categoryKeys.length - 1}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Swipe Indicator */}
      <div className="flex-shrink-0 flex justify-center space-x-1 mt-4">
        {categoryKeys.map((key, index) => (
          <div
            key={key}
            className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              index === activeIndex ? colors.bg : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
