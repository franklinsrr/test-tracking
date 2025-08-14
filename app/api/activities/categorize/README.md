# Activity Categorization API Route

API endpoint for updating activity categories with automatic productivity score recalculation.

## Endpoint

```
POST /api/activities/categorize
```

## Request

### Headers
```
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

### Body
```typescript
{
  activityId: string,    // UUID of the activity to update
  newCategory: string    // New category value
}
```

### Valid Categories
- `focus_work` - Most productive work activities (100 points)
- `other_work` - Secondary work activities (75 points)  
- `neutral` - Neither productive nor distracting (50 points)
- `personal` - Personal activities (25 points)
- `distracting` - Distracting activities (0 points)

## Response

### Success (200)
```typescript
{
  success: true,
  message: "Activity category updated successfully",
  data: {
    activityId: string,
    newCategory: string,
    updatedTotals: {
      focus_work: number,    // Total seconds in focus work
      other_work: number,    // Total seconds in other work
      neutral: number,       // Total seconds in neutral
      personal: number       // Total seconds in personal
    }
  }
}
```

### Error Responses

#### 400 - Bad Request
```typescript
{
  success: false,
  message: string,
  error: "INVALID_ACTIVITY_ID" | "INVALID_CATEGORY" | "CATEGORY_UNCHANGED"
}
```

#### 401 - Unauthorized
```typescript
{
  success: false,
  message: "Authentication required",
  error: "UNAUTHORIZED"
}
```

#### 404 - Not Found
```typescript
{
  success: false,
  message: string,
  error: "PROFILE_NOT_FOUND" | "ACTIVITY_NOT_FOUND"
}
```

#### 405 - Method Not Allowed
```typescript
{
  success: false,
  message: "Method not allowed",
  error: "METHOD_NOT_ALLOWED"
}
```

#### 500 - Internal Server Error
```typescript
{
  success: false,
  message: "Internal server error",
  error: "INTERNAL_ERROR" | "UPDATE_FAILED"
}
```

## Implementation Details

### Authentication & Authorization
1. **JWT Verification**: Uses Supabase server client to verify user authentication
2. **Profile Lookup**: Retrieves user's organization from profiles table
3. **Activity Ownership**: Ensures activity belongs to user's organization
4. **Access Control**: Only organization members can update their activities

### Database Operations
1. **Activity Update**: Updates `category` field in `activity_logs` table
2. **Productivity Calculation**: Recalculates scores for the affected date
3. **Daily Summary Update**: Updates `daily_summaries` table with new totals
4. **Atomic Operations**: Uses transactions where possible

### Productivity Score Calculation

The API recalculates productivity scores using a weighted average:

```typescript
const PRODUCTIVITY_SCORES = {
  focus_work: 100,    // Most productive
  other_work: 75,     // Productive
  neutral: 50,        // Neutral
  personal: 25,       // Less productive
  distracting: 0      // Unproductive
}

// Overall score = (sum of duration * score) / total duration
const productivityScore = Math.round(weightedScore / totalDuration)
```

### Data Updates

#### activity_logs Table
```sql
UPDATE activity_logs 
SET category = $1, updated_at = NOW()
WHERE id = $2 AND organization_id = $3
```

#### daily_summaries Table
```sql
INSERT INTO daily_summaries (...)
VALUES (...)
ON CONFLICT (user_id, organization_id, date)
DO UPDATE SET
  total_time = EXCLUDED.total_time,
  productive_time = EXCLUDED.productive_time,
  neutral_time = EXCLUDED.neutral_time,
  unproductive_time = EXCLUDED.unproductive_time,
  productivity_score = EXCLUDED.productivity_score,
  updated_at = EXCLUDED.updated_at
```

## Usage Examples

### Frontend Integration

```typescript
// Update single activity
const response = await fetch('/api/activities/categorize', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    activityId: 'activity-uuid',
    newCategory: 'focus_work'
  })
})

const result = await response.json()

if (result.success) {
  console.log('Category updated:', result.data.newCategory)
  console.log('Updated totals:', result.data.updatedTotals)
} else {
  console.error('Update failed:', result.message)
}
```

### Bulk Updates

```typescript
// Update multiple activities
const activities = ['id1', 'id2', 'id3']
const updatePromises = activities.map(id => 
  fetch('/api/activities/categorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activityId: id, newCategory: 'focus_work' })
  })
)

const responses = await Promise.all(updatePromises)
const results = await Promise.all(responses.map(r => r.json()))

const successes = results.filter(r => r.success)
const failures = results.filter(r => !r.success)

console.log(`${successes.length} updated, ${failures.length} failed`)
```

## Security Features

### Input Validation
- **Activity ID**: Must be valid UUID string
- **Category**: Must be one of predefined valid categories
- **Organization**: Activity must belong to user's organization

### Error Handling
- **Graceful Degradation**: Main operation succeeds even if summary update fails
- **Detailed Logging**: All errors logged for debugging
- **User-Friendly Messages**: Clear error messages for different scenarios

### Data Integrity
- **Consistency Checks**: Verifies category hasn't already changed
- **Ownership Validation**: Ensures user can only update their org's activities
- **Transaction Safety**: Uses database transactions where appropriate

## Performance Considerations

### Optimization Strategies
1. **Single Activity Query**: Direct lookup by ID for fast retrieval
2. **Batch Date Calculation**: Processes all activities for the day at once
3. **Upsert Operations**: Uses efficient upsert for daily summaries
4. **Minimal Data Transfer**: Returns only essential data in response

### Caching Strategy
- **No Caching**: Real-time updates ensure data consistency
- **Client-Side Optimistic Updates**: UI updates immediately while API processes
- **Database Indexes**: Proper indexes on activity_logs and daily_summaries

## Monitoring & Analytics

### Metrics to Track
- **Request Volume**: Number of categorization requests per day
- **Success Rate**: Percentage of successful updates
- **Response Time**: API response latency
- **Error Patterns**: Common error types and frequencies

### Logging
```typescript
console.log('Activity categorized:', {
  activityId,
  oldCategory: activity.category,
  newCategory,
  userId: user.id,
  organizationId: profile.organization_id
})
```

## Future Enhancements

1. **Batch API**: Single endpoint for multiple activity updates
2. **Undo Functionality**: Store previous category for rollback
3. **Category Suggestions**: AI-powered category recommendations
4. **Audit Trail**: Track all category changes with timestamps
5. **Rate Limiting**: Prevent abuse with request throttling
6. **Webhook Integration**: Notify external systems of category changes
