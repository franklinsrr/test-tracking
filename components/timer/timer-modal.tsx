'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Play, Square, ChevronDown, ChevronRight } from 'lucide-react'
import { Project, Task } from '@/lib/supabase/types'
import { createClient } from '@/lib/supabase/client'
import { useOrganization } from '@/lib/supabase/hooks'
import { useTimer } from '@/contexts/timer-context'
import { toast } from 'sonner'

/**
 * Timer Modal Component
 * 
 * A comprehensive time tracking modal that matches the TimeFlows design.
 * Features a clean, centered layout with project/task selection,
 * real-time timer display, and seamless integration with the database.
 * 
 * Key Features:
 * - Large, prominent timer display (00:00:00 format)
 * - Purple start button / Red stop button
 * - Project and task selection dropdowns
 * - Today's total time tracking
 * - Daily work average display
 * - Auto-save functionality when stopping timer
 * - Clean modal design with proper close/minimize controls
 */
export function TimerModal() {
  const {
    isModalOpen,
    isMinimized,
    isRunning,
    seconds,
    selectedProject,
    selectedTask,
    startTime,
    closeModal,
    minimizeModal,
    startTimer,
    stopTimer,
    setTimerData
  } = useTimer()
  
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [description, setDescription] = useState('')
  const [todayTotal, setTodayTotal] = useState(0)
  const [isFormCollapsed, setIsFormCollapsed] = useState(false)
  
  // Dragging state
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState({ x: 100, y: 100 })
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const timerRef = useRef<HTMLDivElement>(null)
  
  const { organization } = useOrganization()
  const supabase = createClient()

  // Fetch projects when organization changes
  useEffect(() => {
    if (!organization?.id) return

    const fetchProjects = async () => {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('organization_id', organization.id)
        .is('deleted_at', null)
        .eq('status', 'active')
        .order('name')

      if (data) {
        setProjects(data)
      }
    }

    fetchProjects()
  }, [organization?.id, supabase])

  // Fetch tasks when project changes
  useEffect(() => {
    if (!selectedProject) {
      setTasks([])
      return
    }

    const fetchTasks = async () => {
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', selectedProject)
        .is('deleted_at', null)
        .in('status', ['todo', 'in_progress'])
        .order('name')

      if (data) {
        setTasks(data)
      }
    }

    fetchTasks()
  }, [selectedProject, supabase])

  // Fetch today's total time
  useEffect(() => {
    if (!organization?.id) return

    const fetchTodayTotal = async () => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('time_entries')
        .select('duration')
        .eq('user_id', user.id)
        .gte('start_time', today.toISOString())
        .is('deleted_at', null)

      if (data) {
        const total = data.reduce((sum, entry) => sum + (entry.duration || 0), 0)
        setTodayTotal(total)
      }
    }

    fetchTodayTotal()
  }, [organization?.id, supabase])

  // Auto-collapse form when timer starts, expand when stops
  useEffect(() => {
    if (isRunning) {
      setIsFormCollapsed(true)
    } else {
      setIsFormCollapsed(false)
    }
  }, [isRunning])



  /**
   * Formats seconds into HH:MM:SS format for display
   */
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  /**
   * Formats time for today display (HH:MM format)
   */
  const formatTodayTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
  }

  /**
   * Handles start/stop timer functionality with database integration
   */
  const handleStartStop = async () => {
    if (isRunning) {
      // Capture data before stopping timer
      const capturedStartTime = startTime
      const duration = seconds
      const currentDescription = description
      

      
      if (capturedStartTime && duration > 0) {
        // Stop timer first to update the UI
        stopTimer()
        
        try {
          const { data: { user } } = await supabase.auth.getUser()
          if (!user) throw new Error('No user found')
          
          if (!organization?.id) throw new Error('No organization found')

          const endTime = new Date()
          
          const { error } = await supabase
            .from('time_entries')
            .insert({
              user_id: user.id,
              organization_id: organization?.id,
              project_id: selectedProject || null,
              task_id: selectedTask || null,
              start_time: capturedStartTime.toISOString(),
              end_time: endTime.toISOString(),
              description: currentDescription || null,
              manual_entry: true
            })

          if (error) throw error

          toast.success('Time entry saved successfully')
          
          // Reset description and update today total
          setDescription('')
          // The duration is calculated by the database, so we use the captured seconds
          setTodayTotal(prev => prev + duration)
        } catch (error) {
          console.error('Error saving time entry:', error)
          if (error instanceof Error) {
            toast.error(`Failed to save time entry: ${error.message}`)
          } else {
            toast.error('Failed to save time entry')
          }
        }
      } else {
        // If no start time or duration, just stop the timer
        stopTimer()
        toast.warning('No time to save - timer was not running properly')
      }
    } else {
      // Start timer
      if (!selectedProject) {
        toast.error('Please select a project')
        return
      }
      
      startTimer(selectedProject, selectedTask)
    }
  }

  const handleProjectChange = (projectId: string) => {
    setTimerData({ projectId, taskId: '' })
  }

  const handleTaskChange = (taskId: string) => {
    setTimerData({ projectId: selectedProject, taskId })
  }

  // Drag functionality
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!timerRef.current) return
    
    const rect = timerRef.current.getBoundingClientRect()
    setIsDragging(true)
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    })
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !timerRef.current) return
    
    const rect = timerRef.current.getBoundingClientRect()
    const newX = e.clientX - dragOffset.x
    const newY = e.clientY - dragOffset.y
    
    // Keep window within viewport bounds
    const maxX = window.innerWidth - rect.width
    const maxY = window.innerHeight - rect.height
    
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    })
  }, [isDragging, dragOffset])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Add global mouse event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.body.style.userSelect = 'none'
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
        document.body.style.userSelect = ''
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  if (!isModalOpen || isMinimized) return null

  return (
    <div
      ref={timerRef}
      className={`fixed bg-white rounded-xl shadow-2xl w-80 z-50 select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)'
      }}
    >
      {/* Draggable Header */}
      <div 
        className="flex items-center justify-end p-3 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <button
          onClick={closeModal}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors z-10"
          onMouseDown={(e) => e.stopPropagation()}
          title="Close"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

        <div className="px-6 pb-6 -mt-3" onMouseDown={(e) => e.stopPropagation()}>
          {/* Timer Display */}
          <div className="text-center mb-6">
            <div className="text-4xl font-mono font-bold text-gray-900 mb-2 tracking-wider">
              {formatTime(seconds)}
            </div>
            <div className="text-xs text-gray-500">
              Today: {formatTodayTime(todayTotal + (isRunning ? seconds : 0))}
            </div>
          </div>

          {/* Start/Stop Button */}
          <button
            onClick={handleStartStop}
            className={`w-full py-3 px-4 rounded-lg font-semibold text-base transition-all duration-200 mb-4 shadow-lg ${
              isRunning 
                ? 'bg-[#f3e7ff] hover:bg-[#e6d3ff] text-[#9b17fa] border-2 border-[#9b17fa]' 
                : 'bg-purple-600 hover:bg-purple-700 text-white'
            }`}
          >
            {isRunning ? 'Stop' : 'Start'}
          </button>



          {/* Collapsible Form Section */}
          {!isFormCollapsed && (
            <>
              {/* Project Selector */}
          <div className="mb-3">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              PROJECT
            </label>
            <select
              value={selectedProject}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 text-sm"
              disabled={isRunning}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Task Selector */}
          <div className="mb-3">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              TO-DO
            </label>
            <select
              value={selectedTask}
              onChange={(e) => handleTaskChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 text-sm"
              disabled={isRunning || !selectedProject}
            >
              <option value="">Select a to-do</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.name}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              DESCRIPTION (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you working on?"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 text-sm"
              disabled={isRunning}
            />
          </div>
            </>
          )}

          {/* Daily Work Average with Collapse/Expand Button */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <div className="text-xs text-gray-500">
              Daily work avg: 6:31
            </div>
            {isRunning && (
              <button
                onClick={() => setIsFormCollapsed(!isFormCollapsed)}
                className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                onMouseDown={(e) => e.stopPropagation()}
              >
                {isFormCollapsed ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </button>
            )}
          </div>
        </div>
    </div>
  )
}