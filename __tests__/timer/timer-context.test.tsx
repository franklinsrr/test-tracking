import { screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, mockProject, createMockSupabaseClient } from '../utils/test-utils'
import { TimerProvider, useTimer } from '@/contexts/timer-context'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// Test component to access timer context
function TestTimerComponent() {
  const {
    isRunning,
    time,
    currentProject,
    currentTask,
    projects,
    startTimer,
    stopTimer,
    resetTimer,
    setCurrentProject,
    setCurrentTask,
    addProject,
  } = useTimer()

  return (
    <div>
      <div data-testid="is-running">{isRunning.toString()}</div>
      <div data-testid="time">{time}</div>
      <div data-testid="current-project">
        {currentProject ? currentProject.name : 'No project'}
      </div>
      <div data-testid="current-task">{currentTask || 'No task'}</div>
      <div data-testid="projects-count">{projects.length}</div>
      
      <button onClick={startTimer} data-testid="start-button">
        Start
      </button>
      <button onClick={stopTimer} data-testid="stop-button">
        Stop
      </button>
      <button onClick={resetTimer} data-testid="reset-button">
        Reset
      </button>
      
      <button 
        onClick={() => setCurrentProject(mockProject)} 
        data-testid="set-project-button"
      >
        Set Project
      </button>
      
      <button 
        onClick={() => setCurrentTask('Test Task')} 
        data-testid="set-task-button"
      >
        Set Task
      </button>
      
      <button 
        onClick={() => addProject({ name: 'New Project', description: 'Test' })} 
        data-testid="add-project-button"
      >
        Add Project
      </button>
    </div>
  )
}

// Mock Supabase client
jest.mock('@supabase/auth-helpers-nextjs')

describe('TimerProvider', () => {
  let mockSupabase: any
  const user = userEvent.setup()

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
    
    mockSupabase = createMockSupabaseClient()
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('provides initial timer state', () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    expect(screen.getByTestId('is-running')).toHaveTextContent('false')
    expect(screen.getByTestId('time')).toHaveTextContent('0')
    expect(screen.getByTestId('current-project')).toHaveTextContent('No project')
    expect(screen.getByTestId('current-task')).toHaveTextContent('No task')
    expect(screen.getByTestId('projects-count')).toHaveTextContent('0')
  })

  it('starts the timer', async () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const startButton = screen.getByTestId('start-button')
    await user.click(startButton)

    expect(screen.getByTestId('is-running')).toHaveTextContent('true')
  })

  it('increments time when running', async () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const startButton = screen.getByTestId('start-button')
    await user.click(startButton)

    // Advance time by 1 second
    act(() => {
      jest.advanceTimersByTime(1000)
    })

    await waitFor(() => {
      expect(screen.getByTestId('time')).toHaveTextContent('1')
    })

    // Advance time by another 5 seconds
    act(() => {
      jest.advanceTimersByTime(5000)
    })

    await waitFor(() => {
      expect(screen.getByTestId('time')).toHaveTextContent('6')
    })
  })

  it('stops the timer', async () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const startButton = screen.getByTestId('start-button')
    const stopButton = screen.getByTestId('stop-button')

    // Start timer
    await user.click(startButton)
    expect(screen.getByTestId('is-running')).toHaveTextContent('true')

    // Advance time
    act(() => {
      jest.advanceTimersByTime(3000)
    })

    await waitFor(() => {
      expect(screen.getByTestId('time')).toHaveTextContent('3')
    })

    // Stop timer
    await user.click(stopButton)
    expect(screen.getByTestId('is-running')).toHaveTextContent('false')

    // Time should not increment further
    act(() => {
      jest.advanceTimersByTime(2000)
    })

    await waitFor(() => {
      expect(screen.getByTestId('time')).toHaveTextContent('3')
    })
  })

  it('resets the timer', async () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const startButton = screen.getByTestId('start-button')
    const resetButton = screen.getByTestId('reset-button')

    // Start timer and let it run
    await user.click(startButton)
    
    act(() => {
      jest.advanceTimersByTime(5000)
    })

    await waitFor(() => {
      expect(screen.getByTestId('time')).toHaveTextContent('5')
    })

    // Reset timer
    await user.click(resetButton)

    expect(screen.getByTestId('time')).toHaveTextContent('0')
    expect(screen.getByTestId('is-running')).toHaveTextContent('false')
  })

  it('sets current project', async () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const setProjectButton = screen.getByTestId('set-project-button')
    await user.click(setProjectButton)

    expect(screen.getByTestId('current-project')).toHaveTextContent('TimeFlows App')
  })

  it('sets current task', async () => {
    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const setTaskButton = screen.getByTestId('set-task-button')
    await user.click(setTaskButton)

    expect(screen.getByTestId('current-task')).toHaveTextContent('Test Task')
  })

  it('adds a new project', async () => {
    mockSupabase.from.mockReturnValue({
      insert: jest.fn().mockResolvedValue({ 
        data: [{ id: 'new-project-id', name: 'New Project', description: 'Test' }], 
        error: null 
      }),
      select: jest.fn().mockReturnThis(),
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    const addProjectButton = screen.getByTestId('add-project-button')
    await user.click(addProjectButton)

    await waitFor(() => {
      expect(screen.getByTestId('projects-count')).toHaveTextContent('1')
    })

    expect(mockSupabase.from).toHaveBeenCalledWith('projects')
  })

  it('loads projects on initialization', async () => {
    const mockProjects = [
      { id: '1', name: 'Project 1', description: 'First project' },
      { id: '2', name: 'Project 2', description: 'Second project' },
    ]

    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockResolvedValue({ data: mockProjects, error: null }),
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('projects-count')).toHaveTextContent('2')
    })
  })

  it('handles project loading errors gracefully', async () => {
    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockResolvedValue({ data: null, error: { message: 'Database error' } }),
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    // Should still render without crashing
    expect(screen.getByTestId('projects-count')).toHaveTextContent('0')
  })

  it('saves timer session when stopped with project and task', async () => {
    mockSupabase.from.mockReturnValue({
      insert: jest.fn().mockResolvedValue({ data: [], error: null }),
      select: jest.fn().mockReturnThis(),
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    // Set project and task
    await user.click(screen.getByTestId('set-project-button'))
    await user.click(screen.getByTestId('set-task-button'))

    // Start timer and let it run
    await user.click(screen.getByTestId('start-button'))
    
    act(() => {
      jest.advanceTimersByTime(300000) // 5 minutes
    })

    // Stop timer
    await user.click(screen.getByTestId('stop-button'))

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('time_entries')
    })
  })

  it('does not save session for very short durations', async () => {
    const insertSpy = jest.fn()
    mockSupabase.from.mockReturnValue({
      insert: insertSpy,
      select: jest.fn().mockReturnThis(),
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    // Start and immediately stop timer (short duration)
    await user.click(screen.getByTestId('start-button'))
    
    act(() => {
      jest.advanceTimersByTime(5000) // 5 seconds
    })

    await user.click(screen.getByTestId('stop-button'))

    // Should not save very short sessions
    expect(insertSpy).not.toHaveBeenCalled()
  })

  it('persists timer state in localStorage', async () => {
    const localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    }
    
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    // Start timer
    await user.click(screen.getByTestId('start-button'))

    // Should save to localStorage
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'timer-state',
      expect.any(String)
    )
  })

  it('restores timer state from localStorage', () => {
    const savedState = {
      isRunning: false,
      time: 120,
      currentProject: mockProject,
      currentTask: 'Saved Task',
      startTime: Date.now() - 120000,
    }

    const localStorageMock = {
      getItem: jest.fn().mockReturnValue(JSON.stringify(savedState)),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    }
    
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
    })

    renderWithProviders(
      <TimerProvider>
        <TestTimerComponent />
      </TimerProvider>
    )

    expect(screen.getByTestId('time')).toHaveTextContent('120')
    expect(screen.getByTestId('current-project')).toHaveTextContent('TimeFlows App')
    expect(screen.getByTestId('current-task')).toHaveTextContent('Saved Task')
  })
})
