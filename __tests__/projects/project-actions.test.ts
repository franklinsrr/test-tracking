import { createProject, updateProject, deleteProject, getProjects } from '@/lib/projects/actions'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { mockProject, createMockSupabaseClient } from '../utils/test-utils'

// Mock Supabase client
jest.mock('@supabase/auth-helpers-nextjs')

describe('Project Actions', () => {
  let mockSupabase: any

  beforeEach(() => {
    jest.clearAllMocks()
    mockSupabase = createMockSupabaseClient()
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  describe('createProject', () => {
    it('creates a new project successfully', async () => {
      const newProject = {
        name: 'New Project',
        description: 'A test project',
      }

      const expectedProject = {
        id: 'new-project-id',
        ...newProject,
        organization_id: 'org-1',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: [expectedProject],
          error: null,
        }),
        select: jest.fn().mockReturnThis(),
      })

      const result = await createProject(newProject)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(expectedProject)
      expect(mockSupabase.from).toHaveBeenCalledWith('projects')
    })

    it('handles creation errors', async () => {
      const newProject = {
        name: 'New Project',
        description: 'A test project',
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database error', code: '23505' },
        }),
        select: jest.fn().mockReturnThis(),
      })

      const result = await createProject(newProject)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Database error')
    })

    it('validates required fields', async () => {
      const invalidProject = {
        name: '', // Empty name
        description: 'A test project',
      }

      const result = await createProject(invalidProject)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Project name is required')
    })

    it('validates name length', async () => {
      const invalidProject = {
        name: 'A'.repeat(101), // Too long
        description: 'A test project',
      }

      const result = await createProject(invalidProject)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Project name must be less than 100 characters')
    })

    it('handles duplicate project names', async () => {
      const duplicateProject = {
        name: 'Existing Project',
        description: 'A test project',
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { 
            message: 'duplicate key value violates unique constraint',
            code: '23505' 
          },
        }),
        select: jest.fn().mockReturnThis(),
      })

      const result = await createProject(duplicateProject)

      expect(result.success).toBe(false)
      expect(result.error).toContain('A project with this name already exists')
    })
  })

  describe('updateProject', () => {
    it('updates a project successfully', async () => {
      const projectId = 'project-1'
      const updates = {
        name: 'Updated Project',
        description: 'Updated description',
      }

      const updatedProject = {
        id: projectId,
        ...updates,
        organization_id: 'org-1',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T12:00:00Z',
      }

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: [updatedProject],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
      })

      const result = await updateProject(projectId, updates)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(updatedProject)
      expect(mockSupabase.from).toHaveBeenCalledWith('projects')
    })

    it('handles update errors', async () => {
      const projectId = 'project-1'
      const updates = { name: 'Updated Project' }

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Project not found' },
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
      })

      const result = await updateProject(projectId, updates)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Project not found')
    })

    it('validates update data', async () => {
      const projectId = 'project-1'
      const invalidUpdates = {
        name: '', // Empty name
      }

      const result = await updateProject(projectId, invalidUpdates)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Project name cannot be empty')
    })

    it('handles non-existent project', async () => {
      const projectId = 'non-existent'
      const updates = { name: 'Updated Project' }

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
      })

      const result = await updateProject(projectId, updates)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Project not found')
    })
  })

  describe('deleteProject', () => {
    it('deletes a project successfully', async () => {
      const projectId = 'project-1'

      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: [{ id: projectId }],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const result = await deleteProject(projectId)

      expect(result.success).toBe(true)
      expect(mockSupabase.from).toHaveBeenCalledWith('projects')
    })

    it('handles deletion errors', async () => {
      const projectId = 'project-1'

      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Cannot delete project with time entries' },
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const result = await deleteProject(projectId)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Cannot delete project with time entries')
    })

    it('handles non-existent project deletion', async () => {
      const projectId = 'non-existent'

      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const result = await deleteProject(projectId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Project not found')
    })

    it('prevents deletion of projects with active time entries', async () => {
      const projectId = 'project-1'

      // Mock check for time entries
      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn().mockResolvedValue({
            data: [{ id: 'entry-1' }], // Has time entries
            error: null,
          }),
          eq: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
        })
        .mockReturnValueOnce({
          delete: jest.fn(),
          eq: jest.fn().mockReturnThis(),
        })

      const result = await deleteProject(projectId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Cannot delete project that has time entries')
    })
  })

  describe('getProjects', () => {
    it('fetches projects successfully', async () => {
      const mockProjects = [
        mockProject,
        {
          id: 'project-2',
          name: 'Second Project',
          description: 'Another project',
          organization_id: 'org-1',
          created_at: '2023-01-02T00:00:00Z',
          updated_at: '2023-01-02T00:00:00Z',
        },
      ]

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: mockProjects,
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      const result = await getProjects()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockProjects)
      expect(result.data).toHaveLength(2)
    })

    it('handles fetch errors', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database connection error' },
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      const result = await getProjects()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Database connection error')
    })

    it('returns empty array when no projects exist', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      const result = await getProjects()

      expect(result.success).toBe(true)
      expect(result.data).toEqual([])
    })

    it('filters projects by organization', async () => {
      const organizationId = 'org-1'

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [mockProject],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      await getProjects(organizationId)

      expect(mockSupabase.from().eq).toHaveBeenCalledWith('organization_id', organizationId)
    })

    it('orders projects by creation date', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      })

      await getProjects()

      expect(mockSupabase.from().order).toHaveBeenCalledWith('created_at', { ascending: false })
    })
  })

  describe('Project Integration', () => {
    it('creates, updates, and deletes project in sequence', async () => {
      // Create
      const newProject = {
        name: 'Integration Test Project',
        description: 'Testing full lifecycle',
      }

      const createdProject = { id: 'int-project-1', ...newProject }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: [createdProject],
          error: null,
        }),
        select: jest.fn().mockReturnThis(),
      })

      const createResult = await createProject(newProject)
      expect(createResult.success).toBe(true)

      // Update
      const updates = { name: 'Updated Integration Project' }
      const updatedProject = { ...createdProject, ...updates }

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: [updatedProject],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
      })

      const updateResult = await updateProject(createdProject.id, updates)
      expect(updateResult.success).toBe(true)

      // Delete
      mockSupabase.from.mockReturnValue({
        delete: jest.fn().mockResolvedValue({
          data: [{ id: createdProject.id }],
          error: null,
        }),
        eq: jest.fn().mockReturnThis(),
      })

      const deleteResult = await deleteProject(createdProject.id)
      expect(deleteResult.success).toBe(true)
    })
  })
})
