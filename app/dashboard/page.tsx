import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/dashboard/stat-card'
import { ProductivityChart } from '@/components/dashboard/productivity-chart'
import { TimeClassification } from '@/components/dashboard/time-classification'
import { TopApps } from '@/components/dashboard/top-apps'
import { TeamLeaderboard } from '@/components/dashboard/team-leaderboard'
import { ActivityFeed } from '@/components/dashboard/activity-feed'
import { TopCategories } from '@/components/dashboard/top-categories'
import { TopProjects } from '@/components/dashboard/top-projects'
import { TopTasks } from '@/components/dashboard/top-tasks'
import { RealtimeDashboard } from '@/components/dashboard/realtime-dashboard'
import { checkOnboardingStatus } from '@/lib/organizations/actions'
import { redirect } from 'next/navigation'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

/**
 * Fetches dashboard data from Supabase including user stats, productivity metrics,
 * and activity data for the current organization.
 * 
 * @returns Dashboard data object with organization info or null if user is not authenticated/has no org
 */
async function getDashboardData() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Get user profile with organization details
  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id')
    .eq('id', user.id)
    .single()

  if (!profile?.organization_id) return null

  // Get organization details including name
  const { data: organization } = await supabase
    .from('organizations')
    .select('id, name, onboarding_completed')
    .eq('id', profile.organization_id)
    .single()

  if (!organization) return null

  const today = new Date().toISOString().split('T')[0]
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  // Get today's total hours
  const { data: todayHours } = await supabase
    .from('daily_summaries')
    .select('total_tracked_time')
    .eq('organization_id', organization.id)
    .eq('date', today)
    .single()

  // Get active users count - join with profiles to ensure organization filter
  const { count: activeCount } = await supabase
    .from('activity_logs')
    .select('user_id', { count: 'exact', head: true })
    .eq('organization_id', organization.id)
    .gte('created_at', new Date(Date.now() - 5 * 60 * 1000).toISOString())

  // Get average productivity
  const { data: avgProductivity } = await supabase
    .from('daily_summaries')
    .select('productivity_score')
    .eq('organization_id', organization.id)
    .eq('date', today)
    .single()

  // Get top performer - simplified query
  const { data: topPerformerData } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('organization_id', organization.id)
    .limit(1)
    .single()

  // Get weekly productivity data
  const { data: weeklyData } = await supabase
    .from('daily_summaries')
    .select('date, productivity_score')
    .eq('organization_id', organization.id)
    .gte('date', twoWeeksAgo)
    .lte('date', today)
    .order('date')

  // Get time classification
  const { data: timeClassification } = await supabase
    .from('daily_summaries')
    .select('total_productive_time, total_neutral_time, total_unproductive_time')
    .eq('organization_id', organization.id)
    .eq('date', today)
    .single()

  // Get all activity logs for today to aggregate by app
  const { data: todayActivities } = await supabase
    .from('activity_logs')
    .select('app_name, duration')
    .eq('organization_id', organization.id)
    .gte('start_time', today + 'T00:00:00Z')
    .lt('start_time', today + 'T23:59:59Z')
  
  // Aggregate durations by app name
  const appTotals = new Map<string, number>()
  todayActivities?.forEach(activity => {
    const current = appTotals.get(activity.app_name) || 0
    appTotals.set(activity.app_name, current + (activity.duration || 0))
  })
  
  // Convert to array and sort by total duration
  const topApps = Array.from(appTotals.entries())
    .map(([app_name, duration]) => ({ app_name, duration }))
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 5)

  return {
    organization: {
      id: organization.id,
      name: organization.name
    },
    todayHours: todayHours?.total_tracked_time || 0,
    activeCount: activeCount || 0,
    avgProductivity: avgProductivity?.productivity_score || 0,
    topPerformer: topPerformerData,
    weeklyData: weeklyData || [],
    timeClassification: timeClassification || { 
      total_productive_time: 0, 
      total_neutral_time: 0, 
      total_unproductive_time: 0 
    },
    topApps: topApps || []
  }
}

/**
 * Formats seconds into human-readable time format (e.g., "5h 30m")
 * 
 * @param seconds - Time in seconds
 * @returns Formatted time string
 */
function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

/**
 * Processes weekly productivity data into chart-ready format with current and previous week
 * 
 * @param data - Raw productivity data from database
 * @returns Array of objects with day, thisWeek, and lastWeek productivity scores
 */
function processWeeklyData(data: any[]) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const today = new Date()
  const dayOfWeek = today.getDay()
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))

  return days.map((day, index) => {
    const currentDate = new Date(startOfWeek)
    currentDate.setDate(startOfWeek.getDate() + index)
    const dateStr = currentDate.toISOString().split('T')[0]
    
    const thisWeekData = data.find(d => d.date === dateStr)
    const lastWeekDate = new Date(currentDate)
    lastWeekDate.setDate(lastWeekDate.getDate() - 7)
    const lastWeekDateStr = lastWeekDate.toISOString().split('T')[0]
    const lastWeekData = data.find(d => d.date === lastWeekDateStr)

    return {
      day,
      thisWeek: thisWeekData?.productivity_score || 0,
      lastWeek: lastWeekData?.productivity_score || 0
    }
  })
}

/**
 * Calculates percentage breakdown of time classification
 * 
 * @param classification - Time classification data with productive, neutral, unproductive times
 * @returns Object with percentage breakdown
 */
function calculatePercentages(classification: any) {
  const total = classification.total_productive_time + 
                classification.total_neutral_time + 
                classification.total_unproductive_time

  if (total === 0) return { coreWork: 71, nonCoreWork: 28, unproductive: 1 }

  return {
    coreWork: Math.round((classification.total_productive_time / total) * 100),
    nonCoreWork: Math.round((classification.total_neutral_time / total) * 100),
    unproductive: Math.round((classification.total_unproductive_time / total) * 100)
  }
}

/**
 * Processes app usage data into display format with icons and time formatting
 * 
 * @param apps - Raw app usage data from database
 * @returns Array of formatted app objects for display
 */
function processTopApps(apps: any[]) {
  // Default data if no real data available
  if (!apps || apps.length === 0) {
    return [
      { name: 'Figma', icon: 'figma', time: '12h 45m', hours: 12.75, color: 'purple' },
      { name: 'VS Code', icon: 'vscode', time: '9h 10m', hours: 9.17, color: 'blue' },
      { name: 'Notion', icon: 'notion', time: '7h 30m', hours: 7.5, color: 'black' },
      { name: 'Slack', icon: 'slack', time: '5h 22m', hours: 5.37, color: 'green' },
      { name: 'Gmail', icon: 'gmail', time: '3h 5m', hours: 3.08, color: 'red' }
    ]
  }

  return apps.slice(0, 5).map(app => ({
    name: app.app_name,
    icon: app.app_name.toLowerCase(),
    time: formatTime(app.duration),
    hours: app.duration / 3600,
    color: 'blue'
  }))
}

/**
 * Main Dashboard Page Component
 * 
 * Displays overview statistics, productivity charts, time classification,
 * top apps usage, team leaderboard, activity feed, and detailed analytics
 * in a responsive layout.
 * 
 * Layout structure matches the TimeFlows design:
 * - Row 1: 4 stat cards
 * - Row 2: Full-width productivity chart
 * - Row 3: Time classification + Top apps (side by side)
 * - Row 4: Team leaderboard + Activity feed
 * - Row 5: Top Categories + Top Projects + Top Tasks (three columns)
 */
export default async function DashboardPage() {
  // Check onboarding status before loading dashboard
  const onboardingStatus = await checkOnboardingStatus()
  
  if (onboardingStatus.status !== 'complete') {
    redirect(onboardingStatus.redirect)
  }

  const data = await getDashboardData()
  
  // If no data after onboarding check, something is wrong - redirect to onboarding
  if (!data) {
    redirect('/onboarding')
  }
  
  // Use default demo data if no real data available
  const dashboardData = {
    organization: data.organization,
    todayHours: data?.todayHours ? formatTime(data.todayHours) : '42h 15m',
    activeCount: data?.activeCount || 6,
    avgProductivity: data?.avgProductivity || 82,
    topPerformer: data?.topPerformer && data.topPerformer.full_name 
      ? { full_name: data.topPerformer.full_name } 
      : { full_name: 'Olivia Chen' },
    weeklyData: data?.weeklyData && data.weeklyData.length > 0 
      ? processWeeklyData(data.weeklyData)
      : [
          { day: 'Mon', thisWeek: 50, lastWeek: 45 },
          { day: 'Tue', thisWeek: 65, lastWeek: 58 },
          { day: 'Wed', thisWeek: 75, lastWeek: 70 },
          { day: 'Thu', thisWeek: 70, lastWeek: 65 },
          { day: 'Fri', thisWeek: 60, lastWeek: 55 },
          { day: 'Sat', thisWeek: 55, lastWeek: 50 },
          { day: 'Sun', thisWeek: 50, lastWeek: 48 }
        ],
    timeClassification: data?.timeClassification 
      ? calculatePercentages(data.timeClassification)
      : { coreWork: 71, nonCoreWork: 28, unproductive: 1 },
    topApps: data?.topApps 
      ? processTopApps(data.topApps)
      : processTopApps([])
  }

  // Generate initials for top performer avatar
  const topPerformerInitials = dashboardData.topPerformer?.full_name
    ? dashboardData.topPerformer.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'OC'

  return (
    <RealtimeDashboard initialData={dashboardData}>
      {/* Row 2: Full-width Productivity Chart */}
      <div className="w-full">
        <ProductivityChart data={dashboardData.weeklyData} />
      </div>

      {/* Row 3: Time Classification + Top Apps (side by side) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TimeClassification 
          coreWork={dashboardData.timeClassification.coreWork}
          nonCoreWork={dashboardData.timeClassification.nonCoreWork}
          unproductive={dashboardData.timeClassification.unproductive}
        />
        <TopApps apps={dashboardData.topApps} />
      </div>

      {/* Row 4: Team Leaderboard + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TeamLeaderboard />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>

      {/* Row 5: Top Categories + Top Projects + Top Tasks (three columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TopCategories />
        <TopProjects />
        <TopTasks />
      </div>
    </RealtimeDashboard>
  )
}