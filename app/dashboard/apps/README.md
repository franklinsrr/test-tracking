# Apps & URLs Page

The main interface for categorizing and managing application productivity scores in TimeFlows.

## Features

### Page Layout
- **Title**: "Categorize Apps & URLs" with month/year navigation
- **Instructions**: Clear guidance on how to use hover and arrow functionality
- **Action Buttons**: 
  - "Sort uncategorized" - Auto-categorizes uncategorized apps
  - "Manage categories" - Opens category management (coming soon)
- **Four Category Columns**: Focus Work, Other Work, Neutral, Personal or Distracting

### Data Management
- **Real-time Updates**: Uses Supabase subscriptions for live data
- **Database Integration**: Fetches from `activity_logs` table
- **Aggregation**: Groups activities by app name and sums durations
- **Month Navigation**: View different months of activity data
- **Optimistic Updates**: Instant UI feedback when moving cards

### Interactive Features
- **Card Movement**: Left/right arrows to move apps between categories
- **Hover Effects**: "More Details" text appears on hover
- **Auto-sorting**: Cards automatically sorted by duration within each column
- **Smooth Animations**: Powered by framer-motion through CategoryColumn
- **Toast Notifications**: Success/error feedback for all actions

## Database Schema

The page works with the `activity_logs` table:

```sql
activity_logs {
  id: uuid
  organization_id: uuid
  user_id: uuid
  app_name: string
  duration: number (seconds)
  category: string ('focus_work' | 'other_work' | 'neutral' | 'personal')
  start_time: timestamp
  end_time: timestamp
  ...
}
```

## Category Mapping

| UI Category | Database Value | Color |
|-------------|----------------|--------|
| Focus Work | `focus_work` | Blue (#3B82F6) |
| Other Work | `other_work` | Cyan (#06B6D4) |
| Neutral | `neutral` | Gray (#9CA3AF) |
| Personal or Distracting | `personal` | Pink (#EC4899) |

## Component Structure

```tsx
AppsPage
├── Header Section
│   ├── Title
│   ├── Month Navigator
│   ├── Instructions
│   └── Action Buttons
└── Category Grid
    ├── CategoryColumn (Focus Work)
    ├── CategoryColumn (Other Work)
    ├── CategoryColumn (Neutral)
    └── CategoryColumn (Personal)
        └── AppActivityCard (for each app)
```

## Key Functions

### `fetchActivities()`
- Fetches activity logs for selected month
- Groups by app name and calculates total duration
- Maps database categories to UI categories
- Updates state with categorized apps

### `handleCardMove()`
- Handles arrow click events from AppActivityCard
- Calculates target category based on direction
- Updates UI optimistically
- Persists change to database
- Shows success/error notifications

### `mapDbCategoryToLocal()` & `mapLocalCategoryToDb()`
- Converts between database and UI category values
- Ensures consistency across the application

## Real-time Features

The page subscribes to changes in the `activity_logs` table:

```typescript
supabase
  .channel(`activity_logs:${organization.id}`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'activity_logs',
    filter: `organization_id=eq.${organization.id}`
  }, () => {
    fetchActivities()
  })
  .subscribe()
```

## Month Navigation

- Users can navigate between months using arrow buttons
- Future months are disabled
- Data automatically refreshes when month changes
- Month/year displayed in locale format

## Error Handling

- Database errors are caught and displayed via toast
- Failed category updates revert to previous state
- Loading states shown during data fetch
- Organization check prevents unauthorized access

## Performance Optimizations

- Memoized calculations with `useCallback`
- Efficient data aggregation with Map
- Single database query per fetch
- Optimistic UI updates for instant feedback
- Auto-sorting handled by CategoryColumn component

## Future Enhancements

1. **Sort Uncategorized**: 
   - AI-powered auto-categorization
   - Bulk categorization rules
   - Smart suggestions based on app names

2. **Manage Categories**:
   - Custom category creation
   - Category color customization
   - Bulk app reassignment
   - Category rules and patterns

3. **Additional Features**:
   - Export categorization data
   - Productivity insights
   - Time goals per category
   - Category-based blocking/alerts

## Usage in Application

This page is accessible at `/dashboard/apps` and is linked from the sidebar under the "TRACK" section as "Apps & URLs".
