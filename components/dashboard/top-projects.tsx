'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { HelpCircle } from 'lucide-react'
import Link from 'next/link'

/**
 * Project data interface for top projects display
 */
interface ProjectData {
  name: string
  time: string
  hours: number
  color: string
}

/**
 * Props interface for TopProjects component
 */
interface TopProjectsProps {
  projects?: ProjectData[]
}

/**
 * Top Projects Card Component
 * 
 * Displays the most worked-on projects with a compact circular donut chart
 * showing time distribution and a list of projects with their hours.
 * 
 * Features:
 * - Compact card layout matching the design
 * - Smaller circular donut chart with project colors
 * - Total time display in center of donut
 * - Project list with colored indicators
 * - Link to full projects report
 * - Optimized spacing and proportions
 */
export function TopProjects({ projects }: TopProjectsProps) {
  // Default demo data matching the design
  const defaultProjects: ProjectData[] = [
    { name: 'General Work', time: '22h 47m', hours: 22.78, color: '#10B981' },
    { name: 'Business Intelligence Tasks', time: '14h 57m', hours: 14.95, color: '#EF4444' },
    { name: 'HubSpot Companies', time: '3h 17m', hours: 3.28, color: '#F59E0B' },
    { name: 'Google Calendar', time: '2h 52m', hours: 2.87, color: '#3B82F6' },
    { name: 'Other', time: '4h 18m', hours: 4.3, color: '#6B7280' },
  ]

  const displayProjects = projects || defaultProjects
  const totalHours = displayProjects.reduce((sum, project) => sum + project.hours, 0)

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-gray-900">
            Top Projects
          </CardTitle>
          <HelpCircle className="w-4 h-4 text-gray-400" />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-0">
        {/* Compact Donut Chart */}
        <div className="flex items-center justify-center">
          <div className="relative w-24 h-24">
            {/* Simple ring chart using conic-gradient */}
            <div 
              className="w-24 h-24 rounded-full relative"
              style={{
                background: `conic-gradient(
                  ${displayProjects[0]?.color || '#10B981'} 0deg ${(displayProjects[0]?.hours / totalHours * 360) || 180}deg,
                  ${displayProjects[1]?.color || '#EF4444'} ${(displayProjects[0]?.hours / totalHours * 360) || 180}deg ${((displayProjects[0]?.hours + displayProjects[1]?.hours) / totalHours * 360) || 270}deg,
                  ${displayProjects[2]?.color || '#F59E0B'} ${((displayProjects[0]?.hours + displayProjects[1]?.hours) / totalHours * 360) || 270}deg ${((displayProjects[0]?.hours + displayProjects[1]?.hours + displayProjects[2]?.hours) / totalHours * 360) || 320}deg,
                  ${displayProjects[3]?.color || '#3B82F6'} ${((displayProjects[0]?.hours + displayProjects[1]?.hours + displayProjects[2]?.hours) / totalHours * 360) || 320}deg ${((displayProjects[0]?.hours + displayProjects[1]?.hours + displayProjects[2]?.hours + displayProjects[3]?.hours) / totalHours * 360) || 350}deg,
                  ${displayProjects[4]?.color || '#6B7280'} ${((displayProjects[0]?.hours + displayProjects[1]?.hours + displayProjects[2]?.hours + displayProjects[3]?.hours) / totalHours * 360) || 350}deg 360deg
                )`
              }}
            >
              {/* Inner white circle to create donut effect */}
              <div className="absolute inset-3 bg-white rounded-full flex flex-col items-center justify-center">
                <div className="text-sm font-bold text-gray-900">
                  {Math.floor(totalHours)}h {Math.floor((totalHours % 1) * 60)}m
                </div>
                <div className="text-xs text-gray-500">Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Project List */}
        <div className="space-y-2">
          {displayProjects.map((project, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: project.color }}
                />
                <span className="text-sm text-gray-700 truncate">{project.name}</span>
              </div>
              <span className="text-sm font-medium text-gray-900 ml-2">
                {project.time}
              </span>
            </div>
          ))}
        </div>

        {/* Projects Report Link */}
        <div className="pt-2 border-t border-gray-100 text-right">
          <Link
            href="/dashboard/projects"
            className="text-xs text-gray-500 hover:text-gray-600 underline"
          >
            Projects report
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}