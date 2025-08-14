'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

/**
 * Task data interface for top tasks display
 */
interface TaskData {
  name: string
  time: string
  hours: number
  project: string
}

/**
 * Props interface for TopTasks component
 */
interface TopTasksProps {
  tasks?: TaskData[]
}

/**
 * Top Tasks Card Component
 * 
 * Displays the most worked-on tasks with their associated projects
 * and time spent in a compact list format.
 * 
 * Features:
 * - Compact card layout matching the design
 * - Task list with time and project information
 * - Color-coded project names for better organization
 * - Link to full projects report
 * - Optimized spacing and proportions
 * - Clean typography and minimal spacing
 */
export function TopTasks({ tasks }: TopTasksProps) {
  // Default demo data matching the design
  const defaultTasks: TaskData[] = [
    {
      name: 'Finalizar nuevo expense Report',
      time: '9h 34m',
      hours: 9.57,
      project: 'General Work'
    },
    {
      name: 'Campings Q2 2025',
      time: '7h 11m',
      hours: 7.18,
      project: 'Business Intelligence Tasks'
    },
    {
      name: 'Other work',
      time: '6h 48m',
      hours: 6.8,
      project: 'General Work'
    },
    {
      name: 'Emails',
      time: '4h 38m',
      hours: 4.63,
      project: 'General Work'
    },
    {
      name: 'Generación de Reporte de Gastos Jul...',
      time: '2h 42m',
      hours: 2.7,
      project: 'Business Intelligence Tasks'
    }
  ]

  const displayTasks = tasks || defaultTasks

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-gray-900">
          Top Tasks
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 pt-0">
        {/* Compact Tasks List */}
        <div className="space-y-3">
          {displayTasks.map((task, index) => (
            <div key={index} className="space-y-1">
              {/* Task Name and Time */}
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-medium text-gray-900 leading-tight flex-1 line-clamp-1">
                  {task.name}
                </h4>
                <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                  {task.time}
                </span>
              </div>
              
              {/* Project Name */}
              <div className="text-xs">
                <span className="text-gray-500">
                  {task.project}
                </span>
              </div>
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