import { renderHook, act } from '@testing-library/react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRealtime, useActivityLogsRealtime, useTeamStatusRealtime, useUserStatsRealtime } from '@/lib/hooks/use-realtime'
import { createMockSupabaseClient } from '../utils/test-utils'

// Mock Supabase client
jest.mock('@supabase/auth-helpers-nextjs')

describe('useRealtime hook', () => {
  let mockSupabase: any
  let mockChannel: any

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    }
    
    mockSupabase = {
      ...createMockSupabaseClient(),
      channel: jest.fn().mockReturnValue(mockChannel),
      removeChannel: jest.fn(),
    }
    
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  it('sets up subscription on mount', () => {
    const onInsert = jest.fn()
    
    renderHook(() =>
      useRealtime({
        table: 'activity_logs',
        filter: 'user_id=eq.test-user',
        event: 'INSERT',
        onInsert,
      })
    )

    expect(mockSupabase.channel).toHaveBeenCalledWith(
      expect.stringContaining('realtime:activity_logs:user_id=eq.test-user:')
    )
    
    expect(mockChannel.on).toHaveBeenCalledWith(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'activity_logs',
        filter: 'user_id=eq.test-user',
      },
      expect.any(Function)
    )
    
    expect(mockChannel.subscribe).toHaveBeenCalled()
  })

  it('calls onInsert callback for INSERT events', () => {
    const onInsert = jest.fn()
    let subscriptionCallback: any

    mockChannel.on.mockImplementation((event, config, callback) => {
      subscriptionCallback = callback
      return mockChannel
    })

    renderHook(() =>
      useRealtime({
        table: 'activity_logs',
        event: 'INSERT',
        onInsert,
      })
    )

    const mockPayload = {
      eventType: 'INSERT',
      new: { id: '1', application: 'VS Code' },
      old: null,
    }

    act(() => {
      subscriptionCallback(mockPayload)
    })

    expect(onInsert).toHaveBeenCalledWith({ id: '1', application: 'VS Code' })
  })

  it('calls onUpdate callback for UPDATE events', () => {
    const onUpdate = jest.fn()
    let subscriptionCallback: any

    mockChannel.on.mockImplementation((event, config, callback) => {
      subscriptionCallback = callback
      return mockChannel
    })

    renderHook(() =>
      useRealtime({
        table: 'team_members',
        event: 'UPDATE',
        onUpdate,
      })
    )

    const mockPayload = {
      eventType: 'UPDATE',
      new: { id: '1', status: 'away' },
      old: { id: '1', status: 'online' },
    }

    act(() => {
      subscriptionCallback(mockPayload)
    })

    expect(onUpdate).toHaveBeenCalledWith({ id: '1', status: 'away' })
  })

  it('calls onDelete callback for DELETE events', () => {
    const onDelete = jest.fn()
    let subscriptionCallback: any

    mockChannel.on.mockImplementation((event, config, callback) => {
      subscriptionCallback = callback
      return mockChannel
    })

    renderHook(() =>
      useRealtime({
        table: 'projects',
        event: 'DELETE',
        onDelete,
      })
    )

    const mockPayload = {
      eventType: 'DELETE',
      new: null,
      old: { id: '1', name: 'Deleted Project' },
    }

    act(() => {
      subscriptionCallback(mockPayload)
    })

    expect(onDelete).toHaveBeenCalledWith({ id: '1', name: 'Deleted Project' })
  })

  it('calls onChange callback for any event', () => {
    const onChange = jest.fn()
    let subscriptionCallback: any

    mockChannel.on.mockImplementation((event, config, callback) => {
      subscriptionCallback = callback
      return mockChannel
    })

    renderHook(() =>
      useRealtime({
        table: 'activity_logs',
        event: '*',
        onChange,
      })
    )

    const mockPayload = {
      eventType: 'INSERT',
      new: { id: '1', application: 'VS Code' },
      old: null,
    }

    act(() => {
      subscriptionCallback(mockPayload)
    })

    expect(onChange).toHaveBeenCalledWith(mockPayload)
  })

  it('cleans up subscription on unmount', () => {
    const { unmount } = renderHook(() =>
      useRealtime({
        table: 'activity_logs',
        event: 'INSERT',
      })
    )

    unmount()

    expect(mockSupabase.removeChannel).toHaveBeenCalledWith(mockChannel)
  })

  it('handles subscription status updates', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

    mockChannel.subscribe.mockImplementation((callback) => {
      callback('SUBSCRIBED')
    })

    renderHook(() =>
      useRealtime({
        table: 'activity_logs',
        event: 'INSERT',
      })
    )

    expect(consoleSpy).toHaveBeenCalledWith('Subscribed to activity_logs table changes')
    
    consoleSpy.mockRestore()
  })

  it('handles subscription errors', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation()

    mockChannel.subscribe.mockImplementation((callback) => {
      callback('CHANNEL_ERROR')
    })

    renderHook(() =>
      useRealtime({
        table: 'activity_logs',
        event: 'INSERT',
      })
    )

    expect(consoleErrorSpy).toHaveBeenCalledWith('Error subscribing to activity_logs table changes')
    
    consoleErrorSpy.mockRestore()
  })
})

describe('useActivityLogsRealtime hook', () => {
  let mockSupabase: any
  let mockChannel: any

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    }
    
    mockSupabase = {
      ...createMockSupabaseClient(),
      channel: jest.fn().mockReturnValue(mockChannel),
      removeChannel: jest.fn(),
    }
    
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  it('sets up activity logs subscription with user filter', () => {
    const onNewActivity = jest.fn()
    
    renderHook(() =>
      useActivityLogsRealtime('test-user-id', onNewActivity)
    )

    expect(mockChannel.on).toHaveBeenCalledWith(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'activity_logs',
        filter: 'user_id=eq.test-user-id',
      },
      expect.any(Function)
    )
  })
})

describe('useTeamStatusRealtime hook', () => {
  let mockSupabase: any
  let mockChannel: any

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    }
    
    mockSupabase = {
      ...createMockSupabaseClient(),
      channel: jest.fn().mockReturnValue(mockChannel),
      removeChannel: jest.fn(),
    }
    
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  it('sets up team status subscription with team filter', () => {
    const onStatusChange = jest.fn()
    
    renderHook(() =>
      useTeamStatusRealtime('test-team-id', onStatusChange)
    )

    expect(mockChannel.on).toHaveBeenCalledWith(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'team_members',
        filter: 'team_id=eq.test-team-id',
      },
      expect.any(Function)
    )
  })
})

describe('useUserStatsRealtime hook', () => {
  let mockSupabase: any
  let mockChannel: any

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    }
    
    mockSupabase = {
      ...createMockSupabaseClient(),
      channel: jest.fn().mockReturnValue(mockChannel),
      removeChannel: jest.fn(),
    }
    
    ;(createClientComponentClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  it('sets up user stats subscription with user and date filter', () => {
    const onStatsUpdate = jest.fn()
    const today = new Date().toISOString().split('T')[0]
    
    renderHook(() =>
      useUserStatsRealtime('test-user-id', onStatsUpdate)
    )

    expect(mockChannel.on).toHaveBeenCalledWith(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_daily_stats',
        filter: `user_id=eq.test-user-id,date=eq.${today}`,
      },
      expect.any(Function)
    )
  })

  it('calls onStatsUpdate for INSERT and UPDATE events', () => {
    const onStatsUpdate = jest.fn()
    let subscriptionCallback: any

    mockChannel.on.mockImplementation((event, config, callback) => {
      subscriptionCallback = callback
      return mockChannel
    })

    renderHook(() =>
      useUserStatsRealtime('test-user-id', onStatsUpdate)
    )

    // Test INSERT event
    act(() => {
      subscriptionCallback({
        eventType: 'INSERT',
        new: { total_time: 3600, productive_time: 2700 },
        old: null,
      })
    })

    expect(onStatsUpdate).toHaveBeenCalledWith({ total_time: 3600, productive_time: 2700 })

    // Test UPDATE event
    act(() => {
      subscriptionCallback({
        eventType: 'UPDATE',
        new: { total_time: 7200, productive_time: 5400 },
        old: { total_time: 3600, productive_time: 2700 },
      })
    })

    expect(onStatsUpdate).toHaveBeenCalledWith({ total_time: 7200, productive_time: 5400 })
  })

  it('does not call onStatsUpdate for DELETE events', () => {
    const onStatsUpdate = jest.fn()
    let subscriptionCallback: any

    mockChannel.on.mockImplementation((event, config, callback) => {
      subscriptionCallback = callback
      return mockChannel
    })

    renderHook(() =>
      useUserStatsRealtime('test-user-id', onStatsUpdate)
    )

    act(() => {
      subscriptionCallback({
        eventType: 'DELETE',
        new: null,
        old: { total_time: 3600, productive_time: 2700 },
      })
    })

    expect(onStatsUpdate).not.toHaveBeenCalled()
  })
})
