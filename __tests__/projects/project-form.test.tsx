import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, mockProject } from '../utils/test-utils'
import { ProjectForm } from '@/components/projects/project-form'

describe('ProjectForm', () => {
  const user = userEvent.setup()
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders create form correctly', () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    expect(screen.getByText('Create Project')).toBeInTheDocument()
    expect(screen.getByLabelText('Project Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Description')).toBeInTheDocument()
    expect(screen.getByText('Create Project')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('renders edit form with existing data', () => {
    renderWithProviders(
      <ProjectForm 
        project={mockProject}
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    expect(screen.getByText('Edit Project')).toBeInTheDocument()
    expect(screen.getByDisplayValue('TimeFlows App')).toBeInTheDocument()
    expect(screen.getByDisplayValue('A time tracking application')).toBeInTheDocument()
    expect(screen.getByText('Update Project')).toBeInTheDocument()
  })

  it('handles form submission with valid data', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const descriptionInput = screen.getByLabelText('Description')
    const submitButton = screen.getByText('Create Project')

    await user.type(nameInput, 'New Test Project')
    await user.type(descriptionInput, 'A project for testing')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'New Test Project',
        description: 'A project for testing',
      })
    })
  })

  it('validates required fields', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const submitButton = screen.getByText('Create Project')
    await user.click(submitButton)

    expect(screen.getByText('Project name is required')).toBeInTheDocument()
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  it('validates name length', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const submitButton = screen.getByText('Create Project')

    // Test too long name
    await user.type(nameInput, 'A'.repeat(101))
    await user.click(submitButton)

    expect(screen.getByText('Project name must be less than 100 characters')).toBeInTheDocument()
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  it('validates description length', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const descriptionInput = screen.getByLabelText('Description')
    const submitButton = screen.getByText('Create Project')

    await user.type(nameInput, 'Valid Name')
    await user.type(descriptionInput, 'A'.repeat(501))
    await user.click(submitButton)

    expect(screen.getByText('Description must be less than 500 characters')).toBeInTheDocument()
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  it('handles cancel action', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const cancelButton = screen.getByText('Cancel')
    await user.click(cancelButton)

    expect(mockOnCancel).toHaveBeenCalled()
  })

  it('trims whitespace from inputs', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const descriptionInput = screen.getByLabelText('Description')
    const submitButton = screen.getByText('Create Project')

    await user.type(nameInput, '  Trimmed Project  ')
    await user.type(descriptionInput, '  Trimmed description  ')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'Trimmed Project',
        description: 'Trimmed description',
      })
    })
  })

  it('shows loading state during submission', async () => {
    const slowOnSubmit = jest.fn(() => new Promise(resolve => setTimeout(resolve, 1000)))
    
    renderWithProviders(
      <ProjectForm 
        onSubmit={slowOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const submitButton = screen.getByText('Create Project')

    await user.type(nameInput, 'Loading Test')
    await user.click(submitButton)

    expect(screen.getByText('Creating...')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
  })

  it('disables form during submission', async () => {
    const slowOnSubmit = jest.fn(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    renderWithProviders(
      <ProjectForm 
        onSubmit={slowOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const descriptionInput = screen.getByLabelText('Description')
    const submitButton = screen.getByText('Create Project')
    const cancelButton = screen.getByText('Cancel')

    await user.type(nameInput, 'Test Project')
    await user.click(submitButton)

    expect(nameInput).toBeDisabled()
    expect(descriptionInput).toBeDisabled()
    expect(submitButton).toBeDisabled()
    expect(cancelButton).toBeDisabled()
  })

  it('resets form after successful submission', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const descriptionInput = screen.getByLabelText('Description')
    const submitButton = screen.getByText('Create Project')

    await user.type(nameInput, 'Test Project')
    await user.type(descriptionInput, 'Test Description')
    await user.click(submitButton)

    await waitFor(() => {
      expect(nameInput).toHaveValue('')
      expect(descriptionInput).toHaveValue('')
    })
  })

  it('handles submission errors gracefully', async () => {
    const errorOnSubmit = jest.fn().mockRejectedValue(new Error('Submission failed'))
    
    renderWithProviders(
      <ProjectForm 
        onSubmit={errorOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    const submitButton = screen.getByText('Create Project')

    await user.type(nameInput, 'Error Test')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Failed to create project. Please try again.')).toBeInTheDocument()
    })

    // Form should be re-enabled
    expect(submitButton).not.toBeDisabled()
  })

  it('supports keyboard navigation', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    
    // Focus should start on name input
    nameInput.focus()
    expect(nameInput).toHaveFocus()

    // Tab to description
    await user.tab()
    expect(screen.getByLabelText('Description')).toHaveFocus()

    // Tab to submit button
    await user.tab()
    expect(screen.getByText('Create Project')).toHaveFocus()

    // Tab to cancel button
    await user.tab()
    expect(screen.getByText('Cancel')).toHaveFocus()
  })

  it('supports form submission with Enter key', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const nameInput = screen.getByLabelText('Project Name')
    
    await user.type(nameInput, 'Keyboard Project')
    await user.keyboard('{Enter}')

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'Keyboard Project',
        description: '',
      })
    })
  })

  it('shows character count for description', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const descriptionInput = screen.getByLabelText('Description')
    
    await user.type(descriptionInput, 'Test description')

    expect(screen.getByText('16 / 500')).toBeInTheDocument()
  })

  it('highlights validation errors', async () => {
    renderWithProviders(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel}
      />
    )

    const submitButton = screen.getByText('Create Project')
    await user.click(submitButton)

    const nameInput = screen.getByLabelText('Project Name')
    expect(nameInput).toHaveClass('border-red-500') // Error styling
  })
})
