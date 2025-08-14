# Real-time Subscriptions for TimeFlows Dashboard

This document describes the real-time subscription system implemented for the TimeFlows dashboard.

## Overview

The real-time system provides live updates for:
- Activity logs (new activities as they happen)
- User statistics (productivity scores, time totals)
- Team member status changes (online/away/offline)
- Dashboard metrics animations

## Architecture

```
┌─────────────────────┐
│  Dashboard Layout   │
│  (Server Component) │
└──────────┬──────────┘
           │ Wraps with providers
           ▼
┌─────────────────────┐     ┌──────────────────┐
│  RealtimeProvider   │────▶│ Supabase Realtime│
│  (Context Provider) │     │   (WebSockets)   │
└──────────┬──────────┘     └──────────────────┘
           │ Provides context
           ▼
┌─────────────────────┐
│ Dashboard Components│
│ (Client Components) │
└─────────────────────┘
```

## Components

### 1. useRealtime Hook (`lib/hooks/use-realtime.ts`)

A generic hook for subscribing to Supabase table changes:

```typescript
const channel = useRealtime({
  table: 'activity_logs',
  filter: `user_id=eq.${userId}`,
  event: 'INSERT',
  onInsert: (activity) => {
    console.log('New activity:', activity)
  }
})
```

Features:
- Auto-cleanup on unmount
- Type-safe with database types
- Supports INSERT, UPDATE, DELETE events
- Custom event handlers

### 2. RealtimeProvider (`contexts/realtime-context.tsx`)

Manages all real-time subscriptions and state:

```typescript
const { 
  latestActivity,      // Most recent activity
  teamMemberStatuses,  // Map of team member statuses
  currentStats,        // Real-time user statistics
  recentActivities,    // Activity feed
  refreshStats         // Manual refresh function
} = useRealtime()
```

Features:
- Centralized subscription management
- Initial data loading
- Automatic state updates
- Team member status tracking

### 3. RealtimeDashboard (`components/dashboard/realtime-dashboard.tsx`)

Wrapper component for real-time dashboard updates:

```typescript
<RealtimeDashboard initialData={serverData}>
  {/* Dashboard content */}
</RealtimeDashboard>
```

Features:
- Live indicator animation
- Smooth stat card updates
- Activity animations
- Fallback to initial data

### 4. Enhanced Components

#### StatCard
- Animated value transitions
- Update flash animation
- Hover effects
- Type-safe props

#### ActivityFeed
- Real-time activity insertion
- Auto-scroll to new items
- Highlight animation for new activities
- "Live" indicator

#### TeamLeaderboard (Enhanced)
- Real-time member status updates
- Rank change animations
- Online/away/offline indicators
- Current activity display

## Database Tables

### activity_logs
```sql
CREATE TABLE activity_logs (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  application text,
  window_title text,
  duration integer,
  is_productive boolean,
  created_at timestamp with time zone
);

-- Enable real-time
ALTER TABLE activity_logs REPLICA IDENTITY FULL;
```

### user_daily_stats
```sql
CREATE TABLE user_daily_stats (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  date date,
  total_time integer,
  productive_time integer,
  focus_score integer,
  total_activities integer,
  updated_at timestamp with time zone
);

-- Enable real-time
ALTER TABLE user_daily_stats REPLICA IDENTITY FULL;
```

### team_members
```sql
CREATE TABLE team_members (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  team_id uuid,
  status text CHECK (status IN ('online', 'away', 'offline')),
  current_activity text,
  last_seen timestamp with time zone
);

-- Enable real-time
ALTER TABLE team_members REPLICA IDENTITY FULL;
```

## Usage

1. **Enable Real-time in Supabase Dashboard**
   - Go to Database → Replication
   - Enable tables: activity_logs, user_daily_stats, team_members

2. **Wrap Dashboard with Providers**
   ```tsx
   // app/dashboard/layout.tsx
   <RealtimeProvider user={user} teamId={teamId}>
     <TimerProvider>
       {children}
     </TimerProvider>
   </RealtimeProvider>
   ```

3. **Use in Components**
   ```tsx
   function MyComponent() {
     const { currentStats, latestActivity } = useRealtime()
     
     return (
       <div>
         <p>Total time: {formatDuration(currentStats.totalTime)}</p>
         <p>Latest: {latestActivity?.application}</p>
       </div>
     )
   }
   ```

## Performance Considerations

1. **Subscription Limits**
   - Supabase allows 100 concurrent connections per project
   - Each RealtimeProvider creates 3-4 subscriptions
   - Consider connection pooling for large teams

2. **Data Volume**
   - Activity feed limited to 20 most recent items
   - Stats aggregated on server, only totals synced
   - Use database views for complex queries

3. **Optimization Tips**
   - Batch activity inserts on desktop client
   - Use debouncing for rapid updates
   - Implement exponential backoff for reconnection

## Security

1. **Row Level Security (RLS)**
   ```sql
   -- Users can only see their own activities
   CREATE POLICY "Users can view own activities" ON activity_logs
   FOR SELECT USING (auth.uid() = user_id);
   
   -- Team members can see each other's status
   CREATE POLICY "Team members can view status" ON team_members
   FOR SELECT USING (
     team_id IN (
       SELECT team_id FROM team_members 
       WHERE user_id = auth.uid()
     )
   );
   ```

2. **Subscription Filters**
   - Always filter by user_id or team_id
   - Never expose all organization data
   - Use server-side aggregation for sensitive metrics

## Troubleshooting

### No real-time updates
1. Check Supabase Dashboard → Realtime → Logs
2. Verify table replication is enabled
3. Check browser console for WebSocket errors
4. Ensure RLS policies allow SELECT

### Performance issues
1. Reduce subscription count
2. Implement pagination for activity feed
3. Use connection pooling
4. Consider server-sent events for one-way updates

### Connection drops
1. Implement reconnection logic (built into RealtimeManager)
2. Show connection status to users
3. Queue updates during offline periods
4. Sync on reconnection

## Future Enhancements

1. **Presence System**
   - Show who's viewing dashboard
   - Collaborative features
   - Cursor tracking

2. **Push Notifications**
   - Browser notifications for milestones
   - Team achievements
   - Focus session completions

3. **Advanced Analytics**
   - Real-time productivity trends
   - Anomaly detection
   - Predictive insights

4. **Offline Support**
   - Service worker for caching
   - IndexedDB for offline data
   - Background sync
