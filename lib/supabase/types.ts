import { Database } from '@/lib/database.types'

// Extract table types for easier usage
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Specific table types
export type Organization = Tables<'organizations'>
export type Profile = Tables<'profiles'>
export type Project = Tables<'projects'>
export type Task = Tables<'tasks'>
export type TimeEntry = Tables<'time_entries'>
export type ActivityLog = Tables<'activity_logs'>
export type DailySummary = Tables<'daily_summaries'>
export type AppCategory = Tables<'app_categories'>
export type Integration = Tables<'integrations'>
export type Invitation = Tables<'invitations'>
export type WebhookEvent = Tables<'webhook_events'>

// Insert types
export type OrganizationInsert = TablesInsert<'organizations'>
export type ProfileInsert = TablesInsert<'profiles'>
export type ProjectInsert = TablesInsert<'projects'>
export type TaskInsert = TablesInsert<'tasks'>
export type TimeEntryInsert = TablesInsert<'time_entries'>
export type ActivityLogInsert = TablesInsert<'activity_logs'>
export type DailySummaryInsert = TablesInsert<'daily_summaries'>
export type AppCategoryInsert = TablesInsert<'app_categories'>
export type IntegrationInsert = TablesInsert<'integrations'>
export type InvitationInsert = TablesInsert<'invitations'>
export type WebhookEventInsert = TablesInsert<'webhook_events'>

// Update types
export type OrganizationUpdate = TablesUpdate<'organizations'>
export type ProfileUpdate = TablesUpdate<'profiles'>
export type ProjectUpdate = TablesUpdate<'projects'>
export type TaskUpdate = TablesUpdate<'tasks'>
export type TimeEntryUpdate = TablesUpdate<'time_entries'>
export type ActivityLogUpdate = TablesUpdate<'activity_logs'>
export type DailySummaryUpdate = TablesUpdate<'daily_summaries'>
export type AppCategoryUpdate = TablesUpdate<'app_categories'>
export type IntegrationUpdate = TablesUpdate<'integrations'>
export type InvitationUpdate = TablesUpdate<'invitations'>
export type WebhookEventUpdate = TablesUpdate<'webhook_events'>

// Enum types
export type UserRole = Database['public']['Enums']['user_role']
export type TaskStatus = Database['public']['Enums']['task_status']
export type TaskPriority = Database['public']['Enums']['task_priority']
export type ProductivityType = Database['public']['Enums']['productivity_type']
export type IntegrationType = Database['public']['Enums']['integration_type']
export type SubscriptionStatus = Database['public']['Enums']['subscription_status']
export type PlanType = Database['public']['Enums']['plan_type']

// Extended types with relationships
export type ProjectWithStats = Project & {
  total_tracked_time: number
  total_tasks: number
  completed_tasks: number
  progress_percentage: number
  creator?: Pick<Profile, 'id' | 'full_name'>
  tasks?: TaskWithDetails[]
}

export type TaskWithDetails = Task & {
  actual_hours: number
  assignee?: Pick<Profile, 'id' | 'full_name' | 'avatar_url'>
  creator?: Pick<Profile, 'id' | 'full_name'>
  project?: Pick<Project, 'id' | 'name' | 'color'>
}

export type ProfileWithOrganization = Profile & {
  organization: Organization
}

export type TimeEntryWithDetails = TimeEntry & {
  project?: Pick<Project, 'id' | 'name' | 'color'>
  task?: Pick<Task, 'id' | 'title'>
  user: Pick<Profile, 'id' | 'full_name'>
}

// Dashboard types
export type DashboardStats = {
  overview: {
    totalHours: string
    activeNow: number
    avgProductivity: number
    topPerformer: {
      id: string
      name: string
      avatar_url?: string
      hours: string
    }
  }
  weeklyTrend: {
    thisWeek: Array<{ day: string; productivity: number }>
    lastWeek: Array<{ day: string; productivity: number }>
  }
  classification: {
    coreWork: number
    nonCore: number
    unproductive: number
  }
  topApps: Array<{
    name: string
    icon: string
    hours: string
    color: string
    percentage: number
  }>
  teamLeaderboard: Array<{
    rank: number
    user: {
      id: string
      name: string
      avatar?: string
    }
    time: string
    activity: number
    coreWork: number
    achievements: string[]
  }>
  activityFeed: Array<{
    user: string
    action: string
    app: string
    timestamp: string
  }>
}

// API Response types
export type ApiResponse<T = any> = {
  success: boolean
  message?: string
  data?: T
  error?: string
  details?: string
}

// Function parameter types
export type CalculateProductivityParams = {
  organization_id: string
  date?: string
  date_range?: {
    start: string
    end: string
  }
}

export type TrackActivityParams = {
  type: 'manual' | 'activity'
  project_id?: string
  task_id?: string
  start_time?: string
  end_time?: string
  description?: string
  logs?: Array<{
    app_name: string
    window_title: string
    url?: string
    start_time: string
    end_time: string
  }>
}

export type TeamManagementParams = {
  action: 'invite_member' | 'remove_member' | 'update_role' | 'resend_invite'
  organization_id: string
  data: {
    email?: string
    user_id?: string
    role?: UserRole
    invite_id?: string
    reassign_to?: string
  }
}

export type ProjectManagementParams = {
  operation: 'create_project' | 'update_project' | 'delete_project' | 
            'create_task' | 'update_task' | 'delete_task' | 'assign_task'
  data: {
    project_id?: string
    name?: string
    description?: string
    color?: string
    is_billable?: boolean
    hourly_rate?: number
    budget_hours?: number
    is_archived?: boolean
    task_id?: string
    title?: string
    task_description?: string
    status?: TaskStatus
    priority?: TaskPriority
    estimated_hours?: number
    assigned_to?: string
    due_date?: string
    labels?: string[]
  }
}

// Utility types
export type SelectOption = {
  value: string
  label: string
  icon?: string
  color?: string
}

export type FilterOption = {
  field: string
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'in'
  value: any
}

export type SortOption = {
  field: string
  direction: 'asc' | 'desc'
}

// Form types
export type LoginForm = {
  email: string
  password: string
}

export type SignUpForm = {
  email: string
  password: string
  confirmPassword: string
  fullName: string
  organizationName?: string
}

export type ProjectForm = {
  name: string
  description: string
  color: string
  is_billable: boolean
  hourly_rate?: number
  budget_hours?: number
}

export type TaskForm = {
  title: string
  description: string
  project_id: string
  assigned_to?: string
  status: TaskStatus
  priority: TaskPriority
  estimated_hours?: number
  due_date?: string
  labels: string[]
}

export type ProfileForm = {
  full_name: string
  avatar_url?: string
  department?: string
  timezone: string
  notification_preferences: {
    email_reports: boolean
    productivity_alerts: boolean
    task_reminders: boolean
    weekly_summary: boolean
  }
}
