'use client'

import { useEffect, useState, useRef } from 'react'
import { Clock, Pause, Play, Globe, FileText, Circle, Code, Figma } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useOrganization } from '@/lib/supabase/hooks'

interface Activity {
  id: string
  user_id: string
  user_name: string
  action: 'started' | 'stopped' | 'opened' | 'idle' | 'back'
  app_name?: string
  url?: string
  created_at: string
  organization_id: string
}

interface ActivityFeedProps {
  className?: string
}

// Helper function to format time ago
function formatTimeAgo(timestamp: string): string {
  const now = new Date()
  const then = new Date(timestamp)
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return 'just now'
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes} min${minutes > 1 ? 's' : ''} ago`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  } else {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days} day${days > 1 ? 's' : ''} ago`
  }
}

// Default data for demo
const defaultActivities: Activity[] = [
  {
    id: '1',
    user_id: '1',
    user_name: 'John',
    action: 'started',
    app_name: 'VS Code',
    created_at: new Date(Date.now() - 60000).toISOString(),
    organization_id: '1'
  },
  {
    id: '2',
    user_id: '2',
    user_name: 'Sarah',
    action: 'idle',
    created_at: new Date(Date.now() - 180000).toISOString(),
    organization_id: '1'
  },
  {
    id: '3',
    user_id: '3',
    user_name: 'Mike',
    action: 'opened',
    url: 'reddit.com',
    created_at: new Date(Date.now() - 300000).toISOString(),
    organization_id: '1'
  },
  {
    id: '4',
    user_id: '4',
    user_name: 'Emily',
    action: 'back',
    created_at: new Date(Date.now() - 480000).toISOString(),
    organization_id: '1'
  },
  {
    id: '5',
    user_id: '5',
    user_name: 'Alex',
    action: 'started',
    app_name: 'Figma',
    created_at: new Date(Date.now() - 720000).toISOString(),
    organization_id: '1'
  }
]

export function ActivityFeed({ className = '' }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [timeKey, setTimeKey] = useState(0)
  const feedRef = useRef<HTMLDivElement>(null)
  const { organization } = useOrganization()
  const supabase = createClient()

  // Fetch initial activities
  useEffect(() => {
    if (!organization?.id) {
      // Use default data if no organization
      setActivities(defaultActivities)
      return
    }

    const fetchActivities = async () => {
      const { data, error } = await supabase
        .from('activity_logs')
        .select(`
          id,
          user_id,
          action,
          app_name,
          url,
          created_at,
          organization_id,
          profiles!inner(full_name)
        `)
        .eq('organization_id', organization.id)
        .order('created_at', { ascending: false })
        .limit(20)

      if (!error && data) {
        const formattedActivities = data.map(activity => ({
          id: activity.id,
          user_id: activity.user_id,
          user_name: activity.profiles?.full_name?.split(' ')[0] || 'Unknown',
          action: activity.action || 'started',
          app_name: activity.app_name,
          url: activity.url,
          created_at: activity.created_at,
          organization_id: activity.organization_id
        }))
        setActivities(formattedActivities)
      }
    }

    fetchActivities()

    // Set up real-time subscription
    const subscription = supabase
      .channel(`activity_logs:organization_id=eq.${organization.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activity_logs',
          filter: `organization_id=eq.${organization.id}`
        },
        async (payload) => {
          // Fetch user name for the new activity
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', payload.new.user_id)
            .single()

          const newActivity: Activity = {
            id: payload.new.id,
            user_id: payload.new.user_id,
            user_name: profile?.full_name?.split(' ')[0] || 'Unknown',
            action: payload.new.action || 'started',
            app_name: payload.new.app_name,
            url: payload.new.url,
            created_at: payload.new.created_at,
            organization_id: payload.new.organization_id
          }

          setActivities(prev => {
            const updated = [newActivity, ...prev].slice(0, 20)
            // Auto-scroll to top for new items
            if (feedRef.current) {
              feedRef.current.scrollTop = 0
            }
            return updated
          })
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [organization?.id, supabase])

  // Update time display every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeKey(prev => prev + 1)
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  const getActionIcon = (action: Activity['action'], app?: string) => {
    switch (action) {
      case 'started':
        if (app?.toLowerCase().includes('code')) {
          return <Code className="w-4 h-4 text-blue-500" />
        }
        if (app?.toLowerCase().includes('figma')) {
          return <Figma className="w-4 h-4 text-purple-500" />
        }
        return <Play className="w-4 h-4 text-green-500" />
      case 'stopped':
        return <Pause className="w-4 h-4 text-gray-400" />
      case 'idle':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'back':
        return <Circle className="w-4 h-4 fill-green-500 text-green-500" />
      case 'opened':
        return <Globe className="w-4 h-4 text-orange-500" />
      default:
        return <FileText className="w-4 h-4 text-gray-400" />
    }
  }

  const getActivityText = (activity: Activity) => {
    switch (activity.action) {
      case 'started':
        return (
          <>
            <span className="font-medium text-gray-900">{activity.user_name}</span>
            <span className="text-gray-600"> started using </span>
            <span className="font-medium text-gray-900">{activity.app_name}</span>
          </>
        )
      case 'stopped':
        return (
          <>
            <span className="font-medium text-gray-900">{activity.user_name}</span>
            <span className="text-gray-600"> stopped working</span>
          </>
        )
      case 'idle':
        return (
          <>
            <span className="font-medium text-gray-900">{activity.user_name}</span>
            <span className="text-gray-600"> went idle</span>
          </>
        )
      case 'opened':
        return (
          <>
            <span className="font-medium text-gray-900">{activity.user_name}</span>
            <span className="text-gray-600"> opened </span>
            <span className="font-medium text-gray-900">{activity.url}</span>
          </>
        )
      case 'back':
        return (
          <>
            <span className="font-medium text-gray-900">{activity.user_name}</span>
            <span className="text-gray-600"> is back online</span>
          </>
        )
      default:
        return null
    }
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Real-time Activity</h2>
      
      <div 
        ref={feedRef}
        className="space-y-4 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent"
      >
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No recent activity</p>
        ) : (
          activities.map((activity) => (
            <div key={`${activity.id}-${timeKey}`} className="flex items-start gap-3 group">
              <div className="flex-shrink-0 mt-0.5">
                {getActionIcon(activity.action, activity.app_name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  {getActivityText(activity)}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {formatTimeAgo(activity.created_at)}
                </p>
              </div>
              {activity.action === 'opened' && activity.url && (
                <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
