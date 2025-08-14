'use client'

import { useState } from 'react'
import { ChevronDown, Clock, Square } from 'lucide-react'
import { useTimer } from '@/contexts/timer-context'
import { useSidebar } from '@/contexts/sidebar-context'
import { UserDropdown } from './user-dropdown'
import { cn } from '@/lib/utils'

interface HeaderProps {
  className?: string
}

/**
 * Dashboard Header Component
 * 
 * Features:
 * - Team selector dropdown on the left
 * - Date range buttons (Today, This Week, This Month)
 * - Timer display positioned after date range buttons
 * - User avatar dropdown on the right
 * - Real-time timer integration with modal functionality
 * - Responsive design with proper spacing
 */
export function Header({ className = '' }: HeaderProps) {
  const { isRunning, seconds, openModal, isMinimized, maximizeModal } = useTimer()
  const { isCollapsed } = useSidebar()
  const [selectedTeam, setSelectedTeam] = useState('All Members')
  const [selectedDateRange, setSelectedDateRange] = useState('Today')

  /**
   * Formats seconds into HH:MM:SS format for timer display
   */
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  /**
   * Handles timer click to open or maximize the timer modal
   */
  const handleTimerClick = () => {
    if (isMinimized) {
      maximizeModal()
    } else {
      openModal()
    }
  }

  const dateRangeOptions = ['Today', 'This Week', 'This Month']

  return (
    <header className={cn(
      "fixed top-0 right-0 h-16 bg-white border-b border-gray-200 z-10 transition-all duration-300",
      isCollapsed ? "left-16" : "left-64",
      className
    )}>
      <div className="flex items-center justify-between h-full px-6">
        {/* Left side - Team Selector + Date Range + Timer */}
        <div className="flex items-center gap-6">
          {/* Team Selector */}
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
            <span>{selectedTeam}</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {/* Date Range Selector */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            {dateRangeOptions.map((range) => (
              <button
                key={range}
                onClick={() => setSelectedDateRange(range)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  selectedDateRange === range
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Timer - Styled to match design */}
          <button
            onClick={handleTimerClick}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className={`p-1.5 rounded-full ${
              isRunning 
                ? 'bg-[#f3e7ff]' 
                : 'bg-purple-100'
            }`}>
              {isRunning ? (
                <Square className="w-3 h-3 text-[#9b17fa]" />
              ) : (
                <Clock className="w-3 h-3 text-purple-600" />
              )}
            </div>
            <div className="text-lg font-mono font-medium text-purple-600">
              {formatTime(seconds)}
            </div>
          </button>
        </div>

        {/* Right side - User Avatar only */}
        <div className="flex items-center">
          <UserDropdown />
        </div>
      </div>
    </header>
  )
}