'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppActivityCard } from './app-activity-card'

/**
 * Card data interface for CategoryColumn
 */
interface CardData {
  id: string
  appName: string
  iconUrl?: string
  duration: number
  category?: 'focus' | 'other' | 'neutral' | 'distracting'
}

/**
 * Props interface for CategoryColumn component
 */
interface CategoryColumnProps {
  /** Category name to display in header */
  category: string
  /** Total time for this category in seconds */
  totalTime: number
  /** Array of card data to display */
  cards: CardData[]
  /** Color theme for the column */
  color: 'blue' | 'cyan' | 'gray' | 'pink'
  /** Callback when a card needs to be moved */
  onCardMove?: (cardId: string, direction: 'left' | 'right') => void
  /** Set of app names that are currently being moved */
  movingApps?: Set<string>
  /** Whether data is still loading from the database */
  isLoading?: boolean
}

/**
 * CategoryColumn Component
 * 
 * Displays a column of app activity cards with header, progress bar, and smooth animations.
 * 
 * Features:
 * - Category header with name and total time
 * - Color-coded progress bar underneath
 * - Auto-sorted cards by duration (highest first)
 * - Scrollable container for overflow
 * - Smooth enter/exit animations with framer-motion
 * - Card movement controls with callbacks
 * 
 * @param props - Component props
 * @returns React component
 */
export function CategoryColumn({
  category,
  totalTime,
  cards,
  color,
  onCardMove,
  movingApps = new Set(),
  isLoading = false
}: CategoryColumnProps) {
  
  /**
   * Formats total time in seconds to human-readable format
   * Examples: "4h 25m", "2h 43m", "1h 56m"
   */
  const formatTotalTime = (seconds: number): string => {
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
   * Get color classes based on the color prop
   */
  const getColorClasses = (colorName: 'blue' | 'cyan' | 'gray' | 'pink') => {
    const colorMap: Record<'blue' | 'cyan' | 'gray' | 'pink', { progress: string; text: string }> = {
      blue: {
        progress: 'bg-blue-500',
        text: 'text-blue-600'
      },
      cyan: {
        progress: 'bg-cyan-500', 
        text: 'text-cyan-600'
      },
      gray: {
        progress: 'bg-gray-500',
        text: 'text-gray-600'
      },
      pink: {
        progress: 'bg-pink-500',
        text: 'text-pink-600'
      }
    }
    return colorMap[colorName] || colorMap.gray
  }

  /**
   * Sort cards by duration (highest first)
   * Using useMemo to prevent unnecessary re-sorting
   */
  const sortedCards = useMemo(() => {
    return [...cards].sort((a, b) => b.duration - a.duration)
  }, [cards])

  const colorClasses = getColorClasses(color)

  /**
   * Handle card movement
   */
  const handleCardMove = (cardId: string, direction: 'left' | 'right') => {
    onCardMove?.(cardId, direction)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Column Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900">
            {category}
          </h2>
          <span className={`text-sm font-medium ${colorClasses.text}`}>
            {formatTotalTime(totalTime)}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full">
          <div className={`h-1 ${colorClasses.progress} rounded-full`} />
        </div>
      </div>

      {/* Cards Container */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
          <motion.div 
            className="space-y-3 pr-2"
            layout
          >
            <AnimatePresence mode="popLayout">
              {sortedCards.map((card) => (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ 
                    opacity: 0, 
                    y: 20,
                    scale: 0.95
                  }}
                  animate={{ 
                    opacity: movingApps.has(card.appName) ? 0.5 : 1, 
                    y: 0,
                    scale: 1
                  }}
                  exit={{ 
                    opacity: 0, 
                    x: -100,
                    scale: 0.95
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 25,
                    mass: 0.8
                  }}
                  whileHover={{ 
                    scale: movingApps.has(card.appName) ? 1 : 1.02,
                    transition: { duration: 0.2 }
                  }}
                  className="transform-gpu" // Enable GPU acceleration
                >
                  <AppActivityCard
                    appName={card.appName}
                    iconUrl={card.iconUrl}
                    duration={card.duration}
                    category={card.category}
                    onMoveLeft={movingApps.has(card.appName) ? undefined : () => handleCardMove(card.id, 'left')}
                    onMoveRight={movingApps.has(card.appName) ? undefined : () => handleCardMove(card.id, 'right')}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Empty State - only show when not loading */}
      {sortedCards.length === 0 && !isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 flex items-center justify-center"
        >
          <div className="text-center text-gray-500">
            <p className="text-sm">No apps in this category</p>
            <p className="text-xs mt-1">Drag cards here to categorize</p>
          </div>
        </motion.div>
      )}
      
      {/* Loading State for individual columns */}
      {sortedCards.length === 0 && isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 flex items-center justify-center"
        >
          <div className="text-center text-gray-400">
            <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto mb-2"></div>
            <p className="text-sm">Loading apps...</p>
          </div>
        </motion.div>
      )}
    </div>
  )
}
