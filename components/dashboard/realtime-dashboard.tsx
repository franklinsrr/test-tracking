'use client'

import { StatCard } from '@/components/dashboard/stat-card'
import { useRealtime } from '@/contexts/realtime-context'
import { formatDuration } from '@/lib/utils/format'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface RealtimeDashboardProps {
  children: React.ReactNode
  initialData: {
    organization?: {
      id: string
      name: string
    }
    todayHours: string
    activeCount: number
    avgProductivity: number
    topPerformer: {
      full_name: string
    }
  }
}

export function RealtimeDashboard({ children, initialData }: RealtimeDashboardProps) {
  const { currentStats, latestActivity } = useRealtime()
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    // Show live indicator when we receive updates
    if (latestActivity) {
      setIsLive(true)
      const timer = setTimeout(() => setIsLive(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [latestActivity])

  // Calculate productive percentage
  const productivePercentage = currentStats.totalTime > 0
    ? Math.round((currentStats.productiveTime / currentStats.totalTime) * 100)
    : initialData.avgProductivity

  // Format time values
  const totalTimeFormatted = currentStats.totalTime > 0
    ? formatDuration(currentStats.totalTime)
    : initialData.todayHours

  const productiveTimeFormatted = formatDuration(currentStats.productiveTime)

  // Get initials for top performer
  const topPerformerInitials = initialData.topPerformer?.full_name
    ? initialData.topPerformer.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'OC'

  return (
    <div className="space-y-6">
      {/* Organization Name Header */}
      {initialData.organization && (
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome to {initialData.organization.name}
            </h1>
            <p className="text-gray-600 mt-1">Here's your team's activity overview</p>
          </div>
        </div>
      )}

      {/* Live Indicator */}
      {isLive && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-20 right-6 z-50 bg-white rounded-lg shadow-lg px-4 py-2 flex items-center gap-2"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          <span className="text-sm font-medium text-gray-900">Live Updates Active</span>
        </motion.div>
      )}

      {/* Row 1: Top Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Team Hours Today"
          value={totalTimeFormatted}
          animate={true}
        />
        <StatCard 
          title="Active Now"
          value={currentStats.totalActivities > 0 ? currentStats.totalActivities : initialData.activeCount}
          animate={true}
        />
        <StatCard 
          title="Avg Productivity"
          value={productivePercentage}
          animate={true}
        />
        <StatCard 
          title="Top Performer"
          value={topPerformerInitials}
          subtitle={initialData.topPerformer?.full_name || 'Olivia Chen'}
          avatar={topPerformerInitials}
          animate={true}
        />
      </div>

      {/* Rest of the dashboard content */}
      {children}
    </div>
  )
}
