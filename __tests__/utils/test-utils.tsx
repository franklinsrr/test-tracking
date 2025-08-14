import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { TimerProvider } from '@/contexts/timer-context'
import { RealtimeProvider } from '@/contexts/realtime-context'
import { User } from '@supabase/supabase-js'

// Mock user data
export const mockUser: User = {
  id: 'test-user-id',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'test@example.com',
  email_confirmed_at: '2023-01-01T00:00:00Z',
  phone: '',
  confirmed_at: '2023-01-01T00:00:00Z',
  last_sign_in_at: '2023-01-01T00:00:00Z',
  app_metadata: {},
  user_metadata: {},
  identities: [],
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
}

// Mock activity log data
export const mockActivityLog = {
  id: 'activity-1',
  user_id: 'test-user-id',
  application: 'VS Code',
  window_title: 'TimeFlows - test.tsx',
  duration: 300,
  is_productive: true,
  created_at: '2023-01-01T10:00:00Z',
  url: null,
  domain: null,
  project_id: null,
}

// Mock team member data
export const mockTeamMember = {
  id: 'team-member-1',
  user_id: 'test-user-id',
  team_id: 'test-team-id',
  status: 'online' as const,
  current_activity: 'Coding',
  last_seen: '2023-01-01T10:00:00Z',
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T10:00:00Z',
}

// Mock project data
export const mockProject = {
  id: 'project-1',
  name: 'TimeFlows App',
  description: 'A time tracking application',
  organization_id: 'org-1',
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
}

// Mock daily stats
export const mockDailyStats = {
  id: 'stats-1',
  user_id: 'test-user-id',
  date: '2023-01-01',
  total_time: 28800, // 8 hours in seconds
  productive_time: 21600, // 6 hours in seconds
  focus_score: 85,
  total_activities: 50,
  updated_at: '2023-01-01T18:00:00Z',
}

// Custom render function with providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  withTimer?: boolean
  withRealtime?: boolean
  user?: User
  teamId?: string
}

function AllTheProviders({ 
  children, 
  withTimer = true, 
  withRealtime = false, 
  user = mockUser, 
  teamId 
}: {
  children: React.ReactNode
  withTimer?: boolean
  withRealtime?: boolean
  user?: User
  teamId?: string
}) {
  let component = <>{children}</>

  if (withTimer) {
    component = <TimerProvider>{component}</TimerProvider>
  }

  if (withRealtime) {
    component = (
      <RealtimeProvider user={user} teamId={teamId}>
        {component}
      </RealtimeProvider>
    )
  }

  return component
}

export function renderWithProviders(
  ui: ReactElement,
  options: CustomRenderOptions = {}
) {
  const { 
    withTimer = true, 
    withRealtime = false, 
    user = mockUser, 
    teamId,
    ...renderOptions 
  } = options

  return render(ui, {
    wrapper: (props) => (
      <AllTheProviders 
        {...props} 
        withTimer={withTimer} 
        withRealtime={withRealtime} 
        user={user} 
        teamId={teamId} 
      />
    ),
    ...renderOptions,
  })
}

// Mock Supabase client
export const createMockSupabaseClient = (overrides = {}) => ({
  auth: {
    getUser: jest.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
    signInWithPassword: jest.fn().mockResolvedValue({ 
      data: { user: mockUser, session: null }, 
      error: null 
    }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
    onAuthStateChange: jest.fn().mockReturnValue({
      data: { subscription: { unsubscribe: jest.fn() } }
    }),
    ...overrides.auth,
  },
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: mockDailyStats, error: null }),
    insert: jest.fn().mockResolvedValue({ data: [mockProject], error: null }),
    update: jest.fn().mockResolvedValue({ data: [mockProject], error: null }),
    delete: jest.fn().mockResolvedValue({ data: [], error: null }),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    ...overrides.from,
  })),
  channel: jest.fn(() => ({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn().mockImplementation((callback) => {
      if (typeof callback === 'function') {
        callback('SUBSCRIBED')
      }
      return Promise.resolve()
    }),
    unsubscribe: jest.fn(),
    ...overrides.channel,
  })),
  removeChannel: jest.fn(),
  ...overrides,
})

// Mock timer context values
export const mockTimerContext = {
  isRunning: false,
  time: 0,
  currentProject: null,
  currentTask: null,
  projects: [mockProject],
  startTimer: jest.fn(),
  stopTimer: jest.fn(),
  resetTimer: jest.fn(),
  setCurrentProject: jest.fn(),
  setCurrentTask: jest.fn(),
  addProject: jest.fn(),
}

// Mock realtime context values
export const mockRealtimeContext = {
  latestActivity: mockActivityLog,
  teamMemberStatuses: new Map([
    ['test-user-id', {
      status: 'online' as const,
      currentActivity: 'Coding',
      lastSeen: new Date('2023-01-01T10:00:00Z'),
    }]
  ]),
  currentStats: {
    totalTime: 28800,
    productiveTime: 21600,
    focusScore: 85,
    totalActivities: 50,
  },
  recentActivities: [mockActivityLog],
  refreshStats: jest.fn(),
  addActivity: jest.fn(),
}

// Utility functions for testing
export const waitForNextTick = () => new Promise(resolve => setTimeout(resolve, 0))

export const mockLocalStorage = () => {
  const store: Record<string, string> = {}
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key]
    }),
    clear: jest.fn(() => {
      Object.keys(store).forEach(key => delete store[key])
    }),
  }
}

// Test data generators
export const generateMockActivities = (count: number) => {
  return Array.from({ length: count }, (_, index) => ({
    ...mockActivityLog,
    id: `activity-${index + 1}`,
    created_at: new Date(Date.now() - index * 60000).toISOString(),
    application: ['VS Code', 'Chrome', 'Slack', 'Figma'][index % 4],
    is_productive: index % 2 === 0,
  }))
}

export const generateMockTeamMembers = (count: number) => {
  return Array.from({ length: count }, (_, index) => ({
    ...mockTeamMember,
    id: `team-member-${index + 1}`,
    user_id: `user-${index + 1}`,
    status: (['online', 'away', 'offline'] as const)[index % 3],
  }))
}

// Re-export everything from testing-library
export * from '@testing-library/react'
export { default as userEvent } from '@testing-library/user-event'
