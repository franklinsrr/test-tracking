# UncategorizedModal Component

A modal interface for quickly categorizing uncategorized apps and URLs in TimeFlows.

## Features

### Modal Design
- **Full-height modal** with scrollable content area
- **Backdrop blur** effect for focus
- **Clean header** with title and close button
- **Descriptive text** explaining the categorization process

### App Display
- **App icon** with colorful fallback using first letter
- **App name** and time spent
- **Two dropdowns** per app:
  - Current category (disabled, shows "Uncategorized")
  - Target category selector

### Category Options
- Uncategorized (disabled in target dropdown)
- Neutral
- Focus Work
- Other Work
- Personal
- Distracting

### Functionality
- **Auto-save** on dropdown change
- **Success toast** after categorization
- **Automatic removal** from list after categorizing
- **Loading states** with skeleton UI
- **Empty state** when no uncategorized apps

## Usage

```tsx
import { UncategorizedModal } from '@/components/apps/uncategorized-modal'

function MyComponent() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>
        Sort uncategorized
      </button>

      <UncategorizedModal
        open={open}
        onOpenChange={setOpen}
        onCategorized={() => {
          // Refresh your data
          fetchActivities()
        }}
      />
    </>
  )
}
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Controls modal visibility |
| `onOpenChange` | `(open: boolean) => void` | Callback when modal open state changes |
| `onCategorized` | `() => void` | Optional callback after successful categorization |

## Database Integration

The component works with the `activity_logs` table:

```typescript
// Fetches uncategorized apps
const { data } = await supabase
  .from('activity_logs')
  .select('app_name, duration, category')
  .eq('organization_id', organization.id)
  .or('category.is.null,category.eq.uncategorized')

// Updates category for all instances of an app
const { error } = await supabase
  .from('activity_logs')
  .update({ 
    category: newCategory,
    updated_at: new Date().toISOString()
  })
  .eq('organization_id', organization.id)
  .eq('app_name', appName)
```

## Category Mapping

| UI Label | Database Value |
|----------|----------------|
| Uncategorized | `null` |
| Neutral | `neutral` |
| Focus Work | `focus_work` |
| Other Work | `other_work` |
| Personal/Distracting | `personal` |

## Design Details

### Icon Colors
The component generates consistent icon colors based on app name:
- Blue, Green, Purple, Yellow, Red, Indigo, Pink, Orange
- Color selection is deterministic based on name length

### Time Formatting
- `< 1 minute`: Shows seconds (e.g., "45s")
- `< 1 hour`: Shows minutes and seconds (e.g., "12m 30s")
- `>= 1 hour`: Shows hours and minutes (e.g., "2h 15m")

### Accessibility
- Proper ARIA labels on buttons and selects
- Keyboard navigation support via Radix UI
- Focus management on modal open/close
- Disabled states during saving

## State Management

```typescript
const [apps, setApps] = useState<UncategorizedApp[]>([])
const [loading, setLoading] = useState(true)
const [saving, setSaving] = useState<string | null>(null)
```

- `apps`: List of uncategorized applications
- `loading`: Shows skeleton UI while fetching
- `saving`: Tracks which app is being saved (disables dropdowns)

## Error Handling

- Database errors are caught and displayed via toast
- Failed updates don't remove the app from the list
- Network issues show appropriate error messages

## Performance

- Apps are grouped by name with summed durations
- Single database query for all uncategorized apps
- Optimistic UI updates (removes from list immediately)
- Efficient re-renders using React state

## Integration with Apps Page

The modal is triggered by the "Sort uncategorized" button:

```tsx
const handleSortUncategorized = () => {
  setUncategorizedModalOpen(true)
}

<UncategorizedModal
  open={uncategorizedModalOpen}
  onOpenChange={setUncategorizedModalOpen}
  onCategorized={fetchActivities}
/>
```

## Dependencies

- `@radix-ui/react-dialog`: Modal functionality
- `@radix-ui/react-select`: Dropdown components
- `lucide-react`: Icons (X, ChevronDown)
- `sonner`: Toast notifications
- `@supabase/supabase-js`: Database queries
