'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import type { AppActivity } from '@/lib/hooks/use-activities'

interface MobileAppActivityCardProps {
  app: AppActivity
  index: number
  onMoveLeft: () => void
  onMoveRight: () => void
  isMoving: boolean
  canMoveLeft: boolean
  canMoveRight: boolean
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
 * Format duration in mobile-friendly format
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
 * Mobile App Activity Card Component
 * 
 * Condensed card design optimized for mobile devices with touch-friendly controls
 */
export function MobileAppActivityCard({
  app,
  index,
  onMoveLeft,
  onMoveRight,
  isMoving,
  canMoveLeft,
  canMoveRight
}: MobileAppActivityCardProps) {
  const [showControls, setShowControls] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  // Handle swipe gestures for card movement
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
    const isLeftSwipe = distance > 75
    const isRightSwipe = distance < -75

    if (isLeftSwipe && canMoveRight) {
      onMoveRight()
    }
    
    if (isRightSwipe && canMoveLeft) {
      onMoveLeft()
    }

    setShowControls(false)
  }

  const handlePress = () => {
    setShowControls(!showControls)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden ${
        isMoving ? 'opacity-50 pointer-events-none' : ''
      }`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Main Card Content */}
      <div 
        className="flex items-center p-3 active:bg-gray-50 transition-colors"
        onClick={handlePress}
      >
        {/* App Icon */}
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 ${
            app.iconUrl ? '' : getIconColor(app.appName)
          }`}
        >
          {app.iconUrl ? (
            <img
              src={app.iconUrl}
              alt={app.appName}
              className="w-full h-full rounded-lg"
              loading="lazy"
            />
          ) : (
            getIconLetter(app.appName)
          )}
        </div>

        {/* App Info */}
        <div className="flex-1 ml-3 min-w-0">
          <div className="font-medium text-gray-900 truncate text-sm">
            {app.appName}
          </div>
          <div className="text-xs text-gray-500">
            {formatDuration(app.duration)}
          </div>
        </div>

        {/* Touch Indicator */}
        <div className="flex-shrink-0 ml-2">
          <div className="w-1 h-4 bg-gray-300 rounded-full" />
        </div>
      </div>

      {/* Touch Controls Overlay */}
      {showControls && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute inset-0 bg-white bg-opacity-95 backdrop-blur-sm flex items-center justify-center space-x-8"
        >
          {/* Move Left Button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (canMoveLeft) onMoveLeft()
              setShowControls(false)
            }}
            disabled={!canMoveLeft || isMoving}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
              canMoveLeft && !isMoving
                ? 'bg-purple-100 text-purple-600 hover:bg-purple-200 active:scale-95'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* More Details Text */}
          <div className="text-center">
            <div className="text-sm font-medium text-purple-600">Move Card</div>
            <div className="text-xs text-gray-500">Swipe or tap arrows</div>
          </div>

          {/* Move Right Button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (canMoveRight) onMoveRight()
              setShowControls(false)
            }}
            disabled={!canMoveRight || isMoving}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
              canMoveRight && !isMoving
                ? 'bg-purple-100 text-purple-600 hover:bg-purple-200 active:scale-95'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </motion.div>
      )}

      {/* Swipe Indicators */}
      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-1">
          {canMoveLeft && (
            <div className="w-1 h-1 bg-gray-400 rounded-full" />
          )}
          <div className="w-1 h-1 bg-purple-500 rounded-full" />
          {canMoveRight && (
            <div className="w-1 h-1 bg-gray-400 rounded-full" />
          )}
        </div>
      </div>
    </motion.div>
  )
}
