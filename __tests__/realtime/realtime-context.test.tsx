import { screen, waitFor, act } from '@testing-library/react'
import { renderWithProviders, mockUser, mockActivityLog, mockTeamMember, createMockSupabaseClient } from '../utils/test-utils'
import { RealtimeProvider, useRealtime } from '@/contexts/realtime-context'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// Test component to access realtime context
function TestComponent() {
  const { 
    latestActivity, 
    teamMemberStatuses, 
    currentStats, 
    recentActivities, 
    refreshStats,
    addActivity 
  } = useRealtime()

  return (
    <div>
      <div data-testid="latest-activity">
        {latestActivity ? latestActivity.application : 'No activity'}
      </div>
      <div data-testid="total-time">{currentStats.totalTime}</div>
      <div data-testid="productive-time">{currentStats.productiveTime}</div>
      <div data-testid="focus-score">{currentStats.focusScore}</div>
      <div data-testid="total-activities">{currentStats.totalActivities}</div>
      <div data-testid="team-member-count">{teamMemberStatuses.size}</div>
      <div data-testid="recent-activities-count">{recentActivities.length}</div>
      <button onClick={refreshStats} data-testid="refresh-button">
        Refresh Stats
      </button>
      <button 
        onClick={() => addActivity(mockActivityLog)} 
        data-testid="add-activity-button"
      >
        Add Activity
      </button>
    </div>
  )
}

// Mock Supabase client component
jest.mock('@supabase/auth-helpers-nextjs')

describe('RealtimeProvider', () => {
  let mockSupabase: any

  beforeEach(() => {
    jest.clearAllMocks()
    mockSupabase = createMockSupabaseClient()
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  it('provides initial context values', async () => {
    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    expect(screen.getByTestId('latest-activity')).toHaveTextContent('No activity')
    expect(screen.getByTestId('total-time')).toHaveTextContent('0')
    expect(screen.getByTestId('productive-time')).toHaveTextContent('0')
    expect(screen.getByTestId('focus-score')).toHaveTextContent('0')
    expect(screen.getByTestId('total-activities')).toHaveTextContent('0')
    expect(screen.getByTestId('team-member-count')).toHaveTextContent('0')
    expect(screen.getByTestId('recent-activities-count')).toHaveTextContent('0')
  })

  it('loads initial data on mount', async () => {
    const mockStats = {
      total_time: 3600,
      productive_time: 2700,
      focus_score: 85,
      total_activities: 25,
    }

    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: mockStats, error: null }),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
    })

    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('total-time')).toHaveTextContent('3600')
    })

    expect(screen.getByTestId('productive-time')).toHaveTextContent('2700')
    expect(screen.getByTestId('focus-score')).toHaveTextContent('85')
    expect(screen.getByTestId('total-activities')).toHaveTextContent('25')
  })

  it('sets up real-time subscriptions', async () => {
    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    await waitFor(() => {
      expect(mockSupabase.channel).toHaveBeenCalled()
    })

    // Should set up multiple channels for different subscriptions
    expect(mockSupabase.channel).toHaveBeenCalledWith(
      expect.stringContaining('realtime:activity_logs')
    )
  })

  it('handles activity updates via real-time', async () => {
    let subscriptionCallback: any

    mockSupabase.channel.mockReturnValue({
      on: jest.fn().mockImplementation((event, config, callback) => {
        if (config.table === 'activity_logs') {
          subscriptionCallback = callback
        }
        return { subscribe: jest.fn() }
      }),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    })

    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    // Simulate real-time activity update
    act(() => {
      if (subscriptionCallback) {
        subscriptionCallback({
          eventType: 'INSERT',
          new: mockActivityLog,
          old: null,
        })
      }
    })

    await waitFor(() => {
      expect(screen.getByTestId('latest-activity')).toHaveTextContent('VS Code')
    })

    expect(screen.getByTestId('recent-activities-count')).toHaveTextContent('1')
  })

  it('handles team member status updates', async () => {
    let teamSubscriptionCallback: any

    mockSupabase.channel.mockReturnValue({
      on: jest.fn().mockImplementation((event, config, callback) => {
        if (config.table === 'team_members') {
          teamSubscriptionCallback = callback
        }
        return { subscribe: jest.fn() }
      }),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    })

    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    // Simulate team member status update
    act(() => {
      if (teamSubscriptionCallback) {
        teamSubscriptionCallback({
          eventType: 'UPDATE',
          new: {
            ...mockTeamMember,
            status: 'away',
            current_activity: 'In a meeting',
          },
          old: mockTeamMember,
        })
      }
    })

    await waitFor(() => {
      expect(screen.getByTestId('team-member-count')).toHaveTextContent('1')
    })
  })

  it('handles stats updates via real-time', async () => {
    let statsSubscriptionCallback: any

    mockSupabase.channel.mockReturnValue({
      on: jest.fn().mockImplementation((event, config, callback) => {
        if (config.table === 'user_daily_stats') {
          statsSubscriptionCallback = callback
        }
        return { subscribe: jest.fn() }
      }),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    })

    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    // Simulate stats update
    act(() => {
      if (statsSubscriptionCallback) {
        statsSubscriptionCallback({
          eventType: 'UPDATE',
          new: {
            total_time: 7200,
            productive_time: 5400,
            focus_score: 90,
            total_activities: 50,
          },
          old: null,
        })
      }
    })

    await waitFor(() => {
      expect(screen.getByTestId('total-time')).toHaveTextContent('7200')
    })

    expect(screen.getByTestId('productive-time')).toHaveTextContent('5400')
    expect(screen.getByTestId('focus-score')).toHaveTextContent('90')
    expect(screen.getByTestId('total-activities')).toHaveTextContent('50')
  })

  it('provides refresh stats functionality', async () => {
    const mockUpdatedStats = {
      total_time: 9000,
      productive_time: 6300,
      focus_score: 95,
      total_activities: 60,
    }

    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn()
        .mockResolvedValueOnce({ data: null, error: null }) // Initial load
        .mockResolvedValueOnce({ data: mockUpdatedStats, error: null }), // Refresh
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
    })

    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    // Click refresh button
    const refreshButton = screen.getByTestId('refresh-button')
    act(() => {
      refreshButton.click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('total-time')).toHaveTextContent('9000')
    })

    expect(screen.getByTestId('productive-time')).toHaveTextContent('6300')
    expect(screen.getByTestId('focus-score')).toHaveTextContent('95')
    expect(screen.getByTestId('total-activities')).toHaveTextContent('60')
  })

  it('provides add activity functionality', async () => {
    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    // Click add activity button
    const addButton = screen.getByTestId('add-activity-button')
    act(() => {
      addButton.click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('latest-activity')).toHaveTextContent('VS Code')
    })

    expect(screen.getByTestId('recent-activities-count')).toHaveTextContent('1')
    expect(screen.getByTestId('total-activities')).toHaveTextContent('1')
  })

  it('cleans up subscriptions on unmount', async () => {
    const mockUnsubscribe = jest.fn()
    
    mockSupabase.channel.mockReturnValue({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
      unsubscribe: mockUnsubscribe,
    })

    const { unmount } = renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    unmount()

    expect(mockSupabase.removeChannel).toHaveBeenCalled()
  })

  it('handles subscription errors gracefully', async () => {
    mockSupabase.channel.mockReturnValue({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockImplementation((callback) => {
        callback('CHANNEL_ERROR')
      }),
      unsubscribe: jest.fn(),
    })

    // Should not throw error
    renderWithProviders(
      <RealtimeProvider user={mockUser} teamId="test-team">
        <TestComponent />
      </RealtimeProvider>
    )

    // Should still render the component
    expect(screen.getByTestId('latest-activity')).toBeInTheDocument()
  })

  it('works without team ID', async () => {
    renderWithProviders(
      <RealtimeProvider user={mockUser}>
        <TestComponent />
      </RealtimeProvider>
    )

    // Should still set up basic subscriptions
    await waitFor(() => {
      expect(mockSupabase.channel).toHaveBeenCalled()
    })

    // Should not set up team subscriptions
    expect(mockSupabase.channel).not.toHaveBeenCalledWith(
      expect.stringContaining('team_members')
    )
  })
})
