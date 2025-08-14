'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { ProjectCard } from '@/components/projects/project-card'
import { ProjectForm } from '@/components/projects/project-form'
import { DeleteConfirmationModal } from '@/components/projects/delete-confirmation-modal'
import { createProject, updateProject, archiveProject, deleteProject } from '@/lib/projects/actions'
import { Project, ProjectInsert } from '@/lib/supabase/types'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface ProjectsClientProps {
  initialProjects: Project[]
  organizationId: string
}

export default function ProjectsClient({ initialProjects, organizationId }: ProjectsClientProps) {
  // Component state management
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set())
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [projectsToDelete, setProjectsToDelete] = useState<Project[]>([])
  
  const supabase = createClient()

  // Set up real-time subscription for project changes
  // TEMPORARILY DISABLED - debugging 400 error
  // useEffect(() => {
  //   const subscription = supabase
  //     .channel(`projects:organization_id=eq.${organizationId}`)
  //     .on(
  //       'postgres_changes',
  //       {
  //         event: '*',
  //         schema: 'public',
  //         table: 'projects',
  //         filter: `organization_id=eq.${organizationId}`
  //       },
  //       () => {
  //         // Refresh projects when changes occur
  //         refreshProjects()
  //       }
  //     )
  //     .subscribe()

  //   return () => {
  //     subscription.unsubscribe()
  //   }
  // }, [organizationId, supabase])

  /**
   * Refreshes projects from the database
   */
  const refreshProjects = async () => {
    try {
      console.log('Refreshing projects from database...')
      
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *
        `)
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false })

      console.log('Refresh result:', { data, error, count: data?.length })

      if (error) {
        console.error('Error fetching projects:', error)
        return
      }

      if (data) {
        const processedProjects = data.map((project: any) => {
          return {
            ...project,
            totalTime: '0h 0m', // Simplified for now
            activeTasks: 0,
            completedTasks: 0,
            teamMembers: []
          }
        })

        console.log('Setting projects:', processedProjects.map(p => ({ id: p.id, name: p.name })))
        setProjects(processedProjects)
      }
    } catch (error) {
      console.error('Error refreshing projects:', error)
    }
  }

  /**
   * Handles project creation with form data
   */
  const handleCreateProject = async (data: ProjectInsert) => {
    try {
      await createProject(data)
      toast.success('Project created successfully')
      setShowProjectForm(false)
      await refreshProjects()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create project')
      throw error
    }
  }

  /**
   * Handles project updates with form data
   */
  const handleUpdateProject = async (data: ProjectInsert) => {
    if (!editingProject) return

    try {
      await updateProject(editingProject.id, data)
      toast.success('Project updated successfully')
      setEditingProject(undefined)
      await refreshProjects()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update project')
      throw error
    }
  }

  /**
   * Handles project archiving/unarchiving
   */
  const handleArchiveProject = async (project: Project) => {
    try {
      await archiveProject(project.id)
      toast.success(`Project ${project.status === 'archived' ? 'unarchived' : 'archived'} successfully`)
      await refreshProjects()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to archive project')
    }
  }

  /**
   * Handles project deletion with confirmation
   */
  const handleDeleteProject = async (project: Project) => {
    setProjectsToDelete([project])
    setShowDeleteModal(true)
  }

  /**
   * Handles individual project selection
   */
  const handleProjectSelect = (projectId: string, selected: boolean) => {
    setSelectedProjects(prev => {
      const newSet = new Set(prev)
      if (selected) {
        newSet.add(projectId)
      } else {
        newSet.delete(projectId)
      }
      return newSet
    })
  }

  /**
   * Handles select all projects toggle
   */
  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedProjects(new Set(projects.map(p => p.id)))
    } else {
      setSelectedProjects(new Set())
    }
  }

  /**
   * Clears all selected projects
   */
  const handleClearSelection = () => {
    setSelectedProjects(new Set())
  }

  /**
   * Handles editing selected project (only works with single selection)
   */
  const handleEditSelected = () => {
    if (selectedProjects.size === 1) {
      const projectId = Array.from(selectedProjects)[0]
      const project = projects.find(p => p.id === projectId)
      if (project) {
        setEditingProject(project)
        setShowProjectForm(true)
      }
    }
  }

  /**
   * Handles deleting selected projects
   */
  const handleDeleteSelected = async () => {
    const selectedProjectsList = projects.filter(p => selectedProjects.has(p.id))
    setProjectsToDelete(selectedProjectsList)
    setShowDeleteModal(true)
  }

  /**
   * Confirms and executes project deletion
   */
  const handleConfirmDelete = async () => {
    try {
      console.log('Deleting projects:', projectsToDelete.map(p => p.id))
      
      const deletedIds = projectsToDelete.map(p => p.id)
      
      await Promise.all(
        projectsToDelete.map(project => deleteProject(project.id))
      )
      
      // Immediately remove deleted projects from local state
      setProjects(prev => prev.filter(p => !deletedIds.includes(p.id)))
      
      const count = projectsToDelete.length
      toast.success(`${count} project${count > 1 ? 's' : ''} deleted successfully`)
      
      setSelectedProjects(new Set())
      setShowDeleteModal(false)
      setProjectsToDelete([])
      
      // Also refresh from database to ensure consistency
      setTimeout(() => refreshProjects(), 100)
    } catch (error) {
      console.error('Delete error:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete some projects')
      setShowDeleteModal(false)
    }
  }

  /**
   * Cancels project deletion
   */
  const handleCancelDelete = () => {
    setShowDeleteModal(false)
    setProjectsToDelete([])
  }

  return (
    <div className="space-y-6">
      {/* Projects Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
          <p className="text-gray-600 mt-1">Manage your projects and track time efficiently</p>
        </div>
        <button
          onClick={() => setShowProjectForm(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Project
        </button>
      </div>

      {/* Selection Action Bar */}
      {selectedProjects.size > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-purple-900">
                {selectedProjects.size} project{selectedProjects.size > 1 ? 's' : ''} selected
              </span>
              <button
                onClick={handleClearSelection}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                Clear Selection
              </button>
            </div>
            <div className="flex items-center gap-3">
              {selectedProjects.size === 1 && (
                <button
                  onClick={handleEditSelected}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Project
                </button>
              )}
              <button
                onClick={handleDeleteSelected}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select all projects checkbox */}
      {projects.length > 0 && (
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            id="select-all"
            checked={selectedProjects.size === projects.length && projects.length > 0}
            onChange={(e) => handleSelectAll(e.target.checked)}
            className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
          />
          <label htmlFor="select-all" className="text-sm text-gray-700">
            Select all projects
          </label>
        </div>
      )}

      {/* Projects Grid */}
      {projects.length === 0 ? (
        // Empty State
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
          <p className="text-gray-500 mb-6">Get started by creating your first project</p>
          <button
            onClick={() => setShowProjectForm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </button>
        </div>
      ) : (
        // Projects Grid
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              selected={selectedProjects.has(project.id)}
              onSelect={(selected) => handleProjectSelect(project.id, selected)}
              onEdit={(p) => {
                setEditingProject(p)
                setShowProjectForm(true)
              }}
              onArchive={handleArchiveProject}
              onDelete={handleDeleteProject}
            />
          ))}
        </div>
      )}

      {/* Project Form Modal */}
      <ProjectForm
        isOpen={showProjectForm}
        project={editingProject}
        onSubmit={editingProject ? handleUpdateProject : handleCreateProject}
        onCancel={() => {
          setShowProjectForm(false)
          setEditingProject(undefined)
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        projectCount={projectsToDelete.length}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  )
}
