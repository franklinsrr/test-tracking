import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, mockTimerContext, mockProject } from '../utils/test-utils'
import { TimerModal } from '@/components/timer/timer-modal'
import * as TimerContext from '@/contexts/timer-context'

// Mock the timer context
jest.mock('@/contexts/timer-context')

describe('TimerModal', () => {
  const user = userEvent.setup()
  let mockTimerContextValue: any

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockTimerContextValue = {
      ...mockTimerContext,
      isRunning: false,
      time: 0,
      currentProject: null,
      currentTask: null,
      projects: [mockProject],
    }
    
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)
  })

  it('renders timer modal with initial state', () => {
    renderWithProviders(<TimerModal />)

    expect(screen.getByText('Time Tracker')).toBeInTheDocument()
    expect(screen.getByText('00:00:00')).toBeInTheDocument()
    expect(screen.getByText('Start Timer')).toBeInTheDocument()
  })

  it('displays formatted time correctly', () => {
    mockTimerContextValue.time = 3665 // 1 hour, 1 minute, 5 seconds
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    expect(screen.getByText('01:01:05')).toBeInTheDocument()
  })

  it('shows stop button when timer is running', () => {
    mockTimerContextValue.isRunning = true
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    expect(screen.getByText('Stop Timer')).toBeInTheDocument()
    expect(screen.queryByText('Start Timer')).not.toBeInTheDocument()
  })

  it('displays current project and task', () => {
    mockTimerContextValue.currentProject = mockProject
    mockTimerContextValue.currentTask = 'Writing tests'
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    expect(screen.getByText('TimeFlows App')).toBeInTheDocument()
    expect(screen.getByText('Writing tests')).toBeInTheDocument()
  })

  it('starts timer when start button is clicked', async () => {
    renderWithProviders(<TimerModal />)

    const startButton = screen.getByText('Start Timer')
    await user.click(startButton)

    expect(mockTimerContextValue.startTimer).toHaveBeenCalled()
  })

  it('stops timer when stop button is clicked', async () => {
    mockTimerContextValue.isRunning = true
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    const stopButton = screen.getByText('Stop Timer')
    await user.click(stopButton)

    expect(mockTimerContextValue.stopTimer).toHaveBeenCalled()
  })

  it('resets timer when reset button is clicked', async () => {
    mockTimerContextValue.time = 300
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    const resetButton = screen.getByText('Reset')
    await user.click(resetButton)

    expect(mockTimerContextValue.resetTimer).toHaveBeenCalled()
  })

  it('allows project selection', async () => {
    renderWithProviders(<TimerModal />)

    // Find and click the project selector
    const projectSelector = screen.getByText('Select project...')
    await user.click(projectSelector)

    // Should show available projects
    expect(screen.getByText('TimeFlows App')).toBeInTheDocument()
    
    // Select the project
    await user.click(screen.getByText('TimeFlows App'))

    expect(mockTimerContextValue.setCurrentProject).toHaveBeenCalledWith(mockProject)
  })

  it('allows task input', async () => {
    renderWithProviders(<TimerModal />)

    const taskInput = screen.getByPlaceholderText('What are you working on?')
    await user.type(taskInput, 'Writing unit tests')

    expect(mockTimerContextValue.setCurrentTask).toHaveBeenCalledWith('Writing unit tests')
  })

  it('shows add project form when no projects exist', () => {
    mockTimerContextValue.projects = []
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    expect(screen.getByText('No projects yet')).toBeInTheDocument()
    expect(screen.getByText('Create your first project')).toBeInTheDocument()
  })

  it('allows creating a new project', async () => {
    mockTimerContextValue.projects = []
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    const nameInput = screen.getByPlaceholderText('Project name')
    const descriptionInput = screen.getByPlaceholderText('Project description')
    const createButton = screen.getByText('Create Project')

    await user.type(nameInput, 'New Project')
    await user.type(descriptionInput, 'A new test project')
    await user.click(createButton)

    expect(mockTimerContextValue.addProject).toHaveBeenCalledWith({
      name: 'New Project',
      description: 'A new test project',
    })
  })

  it('validates project creation form', async () => {
    mockTimerContextValue.projects = []
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    const createButton = screen.getByText('Create Project')

    // Try to create without filling name
    await user.click(createButton)

    // Should not call addProject without required fields
    expect(mockTimerContextValue.addProject).not.toHaveBeenCalled()
  })

  it('shows timer in running state with pulsing animation', () => {
    mockTimerContextValue.isRunning = true
    mockTimerContextValue.time = 150
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    // Should show running state (exact implementation depends on your component)
    expect(screen.getByText('Stop Timer')).toBeInTheDocument()
    expect(screen.getByText('00:02:30')).toBeInTheDocument()
  })

  it('handles keyboard shortcuts', async () => {
    renderWithProviders(<TimerModal />)

    // Test spacebar to start/stop timer
    await user.keyboard(' ')
    expect(mockTimerContextValue.startTimer).toHaveBeenCalled()

    // Set running state and test spacebar to stop
    mockTimerContextValue.isRunning = true
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    await user.keyboard(' ')
    expect(mockTimerContextValue.stopTimer).toHaveBeenCalled()
  })

  it('prevents starting timer without project when required', async () => {
    // Mock a configuration where project is required
    mockTimerContextValue.requireProject = true
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    const startButton = screen.getByText('Start Timer')
    await user.click(startButton)

    // Should show validation message
    expect(screen.getByText('Please select a project first')).toBeInTheDocument()
    expect(mockTimerContextValue.startTimer).not.toHaveBeenCalled()
  })

  it('auto-saves task as you type', async () => {
    jest.useFakeTimers()
    
    renderWithProviders(<TimerModal />)

    const taskInput = screen.getByPlaceholderText('What are you working on?')
    await user.type(taskInput, 'Testing auto-save')

    // Fast-forward past debounce delay
    jest.advanceTimersByTime(500)

    await waitFor(() => {
      expect(mockTimerContextValue.setCurrentTask).toHaveBeenCalledWith('Testing auto-save')
    })

    jest.useRealTimers()
  })

  it('shows recent tasks for quick selection', () => {
    mockTimerContextValue.recentTasks = ['Writing tests', 'Code review', 'Bug fixes']
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    expect(screen.getByText('Recent tasks')).toBeInTheDocument()
    expect(screen.getByText('Writing tests')).toBeInTheDocument()
    expect(screen.getByText('Code review')).toBeInTheDocument()
    expect(screen.getByText('Bug fixes')).toBeInTheDocument()
  })

  it('selects recent task when clicked', async () => {
    mockTimerContextValue.recentTasks = ['Writing tests']
    ;(TimerContext.useTimer as jest.Mock).mockReturnValue(mockTimerContextValue)

    renderWithProviders(<TimerModal />)

    const recentTask = screen.getByText('Writing tests')
    await user.click(recentTask)

    expect(mockTimerContextValue.setCurrentTask).toHaveBeenCalledWith('Writing tests')
  })
})
