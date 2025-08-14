# useActivities Hook

A comprehensive React hook for managing activity data in the Apps & URLs page of TimeFlows.

## Features

### Data Management
- **SWR Integration**: Efficient data fetching and caching
- **Optimistic Updates**: Instant UI feedback during operations
- **Real-time Subscriptions**: Live updates via Supabase Realtime
- **Automatic Retries**: Built-in error recovery
- **Background Refresh**: Periodic data synchronization

### State Management
- **Categorized Activities**: Pre-grouped data by productivity level
- **Category Totals**: Automatic calculation of time spent per category
- **Loading States**: Proper loading and error handling
- **Cache Management**: Intelligent cache invalidation and updates

### API Integration
- **Move Activities**: Seamless category updates via API
- **Error Handling**: Graceful error recovery with user feedback
- **Performance Optimization**: Efficient batch operations

## Usage

```tsx
import { useActivities } from '@/lib/hooks/use-activities'

function AppsPage() {
  const {
    activities,
    isLoading,
    error,
    totals,
    moveActivity,
    refreshActivities,
    isMoving
  } = useActivities({
    dateRange: {
      start: new Date(2024, 0, 1),
      end: new Date(2024, 0, 31)
    },
    refreshInterval: 30000,
    realtimeEnabled: true
  })

  // Use the data in your component
  return (
    <div>
      {activities.focus.map(app => (
        <AppCard key={app.id} app={app} />
      ))}
    </div>
  )
}
```

## API Reference

### Parameters

```typescript
interface UseActivitiesOptions {
  dateRange?: {
    start: Date
    end: Date
  }
  refreshInterval?: number      // Default: 30000 (30 seconds)
  realtimeEnabled?: boolean     // Default: true
}
```

### Return Value

```typescript
interface UseActivitiesReturn {
  activities: CategorizedActivities
  isLoading: boolean
  error: Error | null
  totals: CategoryTotals
  moveActivity: (appName: string, targetCategory: string) => Promise<void>
  refreshActivities: () => Promise<void>
  isMoving: boolean
}
```

## Data Structures

### CategorizedActivities
```typescript
interface CategorizedActivities {
  focus: AppActivity[]
  other: AppActivity[]
  neutral: AppActivity[]
  distracting: AppActivity[]
}
```

### AppActivity
```typescript
interface AppActivity {
  id: string
  appName: string
  iconUrl?: string
  duration: number
  category: 'focus' | 'other' | 'neutral' | 'distracting'
}
```

### CategoryTotals
```typescript
interface CategoryTotals {
  focus: number      // Total seconds in focus work
  other: number      // Total seconds in other work
  neutral: number    // Total seconds in neutral
  distracting: number // Total seconds in distracting
  total: number      // Sum of all categories
}
```

## SWR Configuration

The hook uses SWR with optimized settings:

```typescript
{
  refreshInterval: 30000,        // 30 second background refresh
  revalidateOnFocus: true,       // Refresh when window gains focus
  revalidateOnReconnect: true,   // Refresh when network reconnects
  dedupingInterval: 10000,       // 10 second deduplication
  errorRetryCount: 3,            // Retry failed requests 3 times
  errorRetryInterval: 5000       // 5 second retry interval
}
```

## Real-time Features

### Supabase Subscriptions
The hook automatically subscribes to activity log changes:

```typescript
supabase
  .channel(`activity_logs:${organization.id}`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'activity_logs',
    filter: `organization_id=eq.${organization.id}`
  }, () => {
    // Automatically refresh data
    mutateActivities()
  })
  .subscribe()
```

### Cache Management
- **Automatic Invalidation**: Cache updates when date range changes
- **Optimistic Updates**: UI updates immediately during operations
- **Error Recovery**: Reverts to cached data on API failures

## Optimistic Updates

The `moveActivity` function implements optimistic updates:

1. **Immediate UI Update**: Changes appear instantly
2. **API Call**: Background API request to persist changes
3. **Error Handling**: Reverts UI on failure
4. **Success Confirmation**: Shows success toast

```typescript
// Optimistic update
await mutateActivities(optimisticData, false)

// API call
const responses = await Promise.all(updatePromises)

// Revalidate on success
await mutateActivities()
```

## Error Handling

### Automatic Retries
- **Failed Requests**: Automatically retried up to 3 times
- **Network Errors**: Exponential backoff retry strategy
- **User Feedback**: Toast notifications for all errors

### Error Recovery
```typescript
{
  onError: (error) => {
    console.error('Error fetching activities:', error)
    toast.error('Failed to load activities')
  }
}
```

### Graceful Degradation
- **Cached Data**: Shows last successful data during errors
- **Retry Options**: Manual refresh button on error
- **Partial Failures**: Continues operation even if some requests fail

## Performance Optimizations

### Efficient Data Fetching
- **Single Query**: Fetches all activities in one request
- **Grouped Processing**: Groups by app on client-side
- **Sorted Results**: Pre-sorted by duration for display

### Memory Management
- **Cleanup Subscriptions**: Automatic cleanup on unmount
- **Memoized Calculations**: Efficient total calculations
- **Debounced Updates**: Prevents excessive re-renders

### Caching Strategy
```typescript
// Cache key includes all relevant parameters
const swrKey = [
  'activities',
  organization.id,
  dateRange.start.toISOString(),
  dateRange.end.toISOString()
]
```

## Utility Functions

### Cache Management
```typescript
import { activitiesUtils } from '@/lib/hooks/use-activities'

// Manually invalidate cache
await activitiesUtils.invalidateCache(orgId, startDate, endDate)

// Pre-fetch data
await activitiesUtils.prefetch(orgId, startDate, endDate)

// Get cache key
const key = activitiesUtils.getCacheKey(orgId, startDate, endDate)
```

## Integration Examples

### With Month Navigation
```typescript
const [selectedMonth, setSelectedMonth] = useState(new Date())

const dateRange = useMemo(() => ({
  start: new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1),
  end: new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0)
}), [selectedMonth])

const { activities } = useActivities({ dateRange })
```

### With Error Boundaries
```typescript
function AppsPageWithErrorBoundary() {
  const { activities, error, refreshActivities } = useActivities()

  if (error) {
    return (
      <ErrorFallback 
        error={error} 
        onRetry={refreshActivities}
      />
    )
  }

  return <AppsPageContent activities={activities} />
}
```

### With Loading States
```typescript
function AppsPageContent() {
  const { activities, isLoading, isMoving } = useActivities()

  return (
    <div>
      {isLoading && <LoadingSkeleton />}
      {isMoving && <MovingIndicator />}
      <CategoryColumns activities={activities} />
    </div>
  )
}
```

## Best Practices

### 1. Date Range Management
```typescript
// Use memoized date ranges to prevent unnecessary re-fetches
const dateRange = useMemo(() => ({
  start: startOfMonth(selectedMonth),
  end: endOfMonth(selectedMonth)
}), [selectedMonth])
```

### 2. Error Handling
```typescript
// Always provide user feedback for errors
const { error, refreshActivities } = useActivities()

useEffect(() => {
  if (error) {
    // Show retry option to user
    showErrorDialog(error, refreshActivities)
  }
}, [error, refreshActivities])
```

### 3. Real-time Updates
```typescript
// Enable real-time updates for collaborative features
const { activities } = useActivities({ 
  realtimeEnabled: true,
  refreshInterval: 30000 
})
```

### 4. Performance Monitoring
```typescript
// Monitor hook performance
const { activities, isLoading } = useActivities()

useEffect(() => {
  if (!isLoading) {
    // Track load time for analytics
    analytics.track('activities_loaded', {
      count: Object.values(activities).flat().length,
      loadTime: Date.now() - startTime
    })
  }
}, [isLoading, activities])
```

## Troubleshooting

### Common Issues

1. **Data Not Loading**
   - Check organization context is available
   - Verify Supabase connection
   - Check date range validity

2. **Real-time Updates Not Working**
   - Ensure `realtimeEnabled: true`
   - Check Supabase realtime configuration
   - Verify organization permissions

3. **Optimistic Updates Failing**
   - Check API endpoint availability
   - Verify authentication tokens
   - Monitor network connectivity

4. **Memory Leaks**
   - Ensure component unmounting properly
   - Check subscription cleanup
   - Monitor re-render frequency

### Debug Mode
```typescript
// Enable detailed logging
const { activities } = useActivities({
  onError: (error) => {
    console.error('Activities error:', error)
    // Send to error tracking service
  }
})
```

## Migration Guide

### From Direct Database Calls
```typescript
// Before
const [activities, setActivities] = useState([])
const [loading, setLoading] = useState(true)

useEffect(() => {
  fetchActivities().then(setActivities)
}, [])

// After
const { activities, isLoading } = useActivities()
```

### From Manual State Management
```typescript
// Before
const moveActivity = async (appName, category) => {
  setActivities(optimisticUpdate)
  try {
    await api.updateCategory(appName, category)
  } catch (error) {
    setActivities(previousState)
  }
}

// After
const { moveActivity } = useActivities()
// Optimistic updates handled automatically
```
