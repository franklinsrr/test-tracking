'use client'

import { Clock, Users } from 'lucide-react'
import { Project } from '@/lib/supabase/types'

interface ProjectCardProps {
  project: Project & {
    totalTime?: string
    activeTasks?: number
    completedTasks?: number
    teamMembers?: Array<{ id: string; name: string; avatar?: string }>
  }
  selected?: boolean
  onSelect?: (selected: boolean) => void
  onEdit?: (project: Project) => void
  onArchive?: (project: Project) => void
  onDelete?: (project: Project) => void
}

export function ProjectCard({ project, selected = false, onSelect, onEdit, onArchive, onDelete }: ProjectCardProps) {
  return (
    <div className={`rounded-lg border p-6 hover:shadow-md transition-all ${
      selected 
        ? 'border-purple-200 bg-purple-50' 
        : 'border-gray-200 bg-white'
    }`}>
      {/* Project header with checkbox and color indicator */}
      <div className="flex items-center gap-3 mb-4">
        <input 
          type="checkbox" 
          checked={selected}
          onChange={(e) => onSelect?.(e.target.checked)}
          className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
        />
        <div 
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: project.color }}
        />
        <h3 className="text-lg font-medium text-gray-900">{project.name}</h3>
      </div>

      {/* Project stats */}
      <div className="flex items-center gap-6 mb-4">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>{project.totalTime || '0h 0m'}</span>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Users className="w-4 h-4" />
          <span>{project.teamMembers?.length || 0} members</span>
        </div>
      </div>

      {/* View Details link */}
      <button 
        onClick={() => onEdit?.(project)}
        className="text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors"
      >
        View Details
      </button>
    </div>
  )
}
