'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'

/**
 * Props interface for AppActivityCard component
 */
interface AppActivityCardProps {
  /** Name of the app or website */
  appName: string
  /** Optional URL to app icon image */
  iconUrl?: string
  /** Duration in seconds */
  duration: number
  /** Category of the app (for styling context) */
  category?: 'focus' | 'other' | 'neutral' | 'distracting'
  /** Callback when left arrow is clicked */
  onMoveLeft?: () => void
  /** Callback when right arrow is clicked */
  onMoveRight?: () => void
}

/**
 * AppActivityCard Component
 * 
 * Displays app/website usage information with hover effects and category movement controls.
 * 
 * Features:
 * - App icon (uses first letter fallback if no image provided)
 * - App name and formatted time duration
 * - Hover state shows "More Details" in purple instead of time
 * - Left/right arrow buttons appear on hover for category movement
 * - Colorful icon backgrounds based on app name
 * - Clean card design with subtle shadow
 * 
 * @param props - Component props
 * @returns React component
 */
export function AppActivityCard({
  appName,
  iconUrl,
  duration,
  category = 'neutral',
  onMoveLeft,
  onMoveRight
}: AppActivityCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  /**
   * Formats duration in seconds to human-readable format
   * Examples: "1h 13m", "45m 12s", "22m 33s"
   */
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`
    } else {
      return `${remainingSeconds}s`
    }
  }

  /**
   * Gets background color for app icon based on app name
   * Creates consistent colors for same app names
   */
  const getIconBgColor = (name: string): string => {
    const colors = [
      'bg-blue-500',
      'bg-purple-500', 
      'bg-green-500',
      'bg-yellow-500',
      'bg-red-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-teal-500',
      'bg-orange-500',
      'bg-cyan-500'
    ]
    
    // Use app name to consistently pick a color
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return colors[hash % colors.length]
  }

  /**
   * Gets the first letter of app name for fallback icon
   */
  const getAppInitial = (name: string): string => {
    return name.charAt(0).toUpperCase()
  }

  return (
    <div
      className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-all duration-200 group cursor-pointer relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between">
        {/* Left side: Icon and App Name */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* App Icon */}
          <div className="relative w-10 h-10 flex-shrink-0">
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt={`${appName} icon`}
                width={40}
                height={40}
                className="w-10 h-10 rounded-lg object-cover"
                onError={(e) => {
                  // Fallback to letter icon if image fails to load
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                }}
              />
            ) : null}
            {/* Fallback letter icon - always rendered, hidden if image loads */}
            <div 
              className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-sm ${
                iconUrl ? 'absolute inset-0' : ''
              } ${getIconBgColor(appName)}`}
              style={{ display: iconUrl ? 'none' : 'flex' }}
            >
              {getAppInitial(appName)}
            </div>
          </div>

          {/* App Name and Duration */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {appName}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatDuration(duration)}
            </p>
          </div>
        </div>

        {/* Right side: Time/More Details */}
        <div className="flex items-center gap-2">
          {/* Left Arrow - appears on hover */}
          {onMoveLeft && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onMoveLeft()
              }}
              className={`p-1 rounded-md transition-all duration-200 ${
                isHovered 
                  ? 'opacity-100 scale-100 hover:bg-purple-100 hover:text-purple-600' 
                  : 'opacity-0 scale-75'
              } text-gray-400`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {/* More Details on hover */}
          {isHovered && (
            <div className="text-sm text-right">
              <span className="text-purple-600 font-medium">More Details</span>
            </div>
          )}

          {/* Right Arrow - appears on hover */}
          {onMoveRight && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onMoveRight()
              }}
              className={`p-1 rounded-md transition-all duration-200 ${
                isHovered 
                  ? 'opacity-100 scale-100 hover:bg-purple-100 hover:text-purple-600' 
                  : 'opacity-0 scale-75'
              } text-gray-400`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
