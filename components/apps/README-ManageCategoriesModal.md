# ManageCategoriesModal Component

A comprehensive modal interface for managing productivity category settings in TimeFlows.

## Features

### Modal Layout
- **Two-column grid** for category groups (responsive)
- **Full-height modal** (90vh) with scrollable content
- **Clean header** with title and description
- **Footer** with Cancel and Save buttons

### Category Structure
The modal organizes categories into 11 main groups:

1. **Business**: General, Accounting, Administration, Sales, Marketing, Customer Relations, Intelligence, Operations, Project Management
2. **Communication & Scheduling**: General, Calendars, Email, Instant Message, Meetings, Voice Chat
3. **Social Networking**: General, Professional Networking
4. **Design & Composition**: General, 3D Graphic Design, Audio Editing, Graphic Design, Presentation, Engineering & Drafting, Video Editing, Writing
5. **Entertainment**: General, Comedy, Games, Music, Photos, Video
6. **News & Opinion**: General, Business, Entertainment, Society, Science & Technology, Sports, Regional, International
7. **Reference & Learning**: General, Business & Finance, Employment, Food, Health & Medicine, Home & Garden, Legal & Gov't, Maps & Regional, Engineering & Technology, Search, Travel & Outdoors
8. **Software Development**: General, Design & Planning, Editing & IDEs, Quality Assurance, Systems Operations, Data Modeling & Analysis
9. **Shopping**: General, Office, Electronics, Clothes & Personal
10. **Utilities**: General, Anti-Virus & Spyware, Browsers, Internet Utilities, File Sharing, Virtualization, Other
11. **Miscellaneous**: General

### Productivity Levels
Each category can be assigned one of five productivity levels:

| Level | Color | Description |
|-------|-------|-------------|
| Focus Work | Blue | Most productive work |
| Other Work | Cyan | Secondary work activities |
| Neutral | Gray | Neither productive nor distracting |
| Personal | Purple | Personal activities |
| Distracting | Orange | Distracting activities |

### Interactive Features
- **Dropdown selectors** for each category's productivity level
- **Edit buttons** (pencil icon) to rename categories
- **Inline editing** with Enter to save, Escape to cancel
- **Add sub-category** links for each group
- **Visual indicators** with colored dots in dropdowns
- **Disabled state** while saving

## Usage

```tsx
import { ManageCategoriesModal } from '@/components/apps/manage-categories-modal'

function MyComponent() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>
        Manage categories
      </button>

      <ManageCategoriesModal
        open={open}
        onOpenChange={setOpen}
        onCategoriesUpdated={() => {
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
| `onCategoriesUpdated` | `() => void` | Optional callback after successful save |

## State Management

```typescript
const [categories, setCategories] = useState<Record<string, CategoryGroup>>(DEFAULT_CATEGORIES)
const [saving, setSaving] = useState<string | null>(null)
const [editingCategory, setEditingCategory] = useState<{ group: string; index: number } | null>(null)
```

- `categories`: The complete category structure
- `saving`: Tracks save state (null or 'all')
- `editingCategory`: Tracks which category is being edited

## Database Integration

The component saves category settings to the organization's settings:

```typescript
// Save to organization settings JSONB field
const { error } = await supabase
  .from('organizations')
  .update({ 
    settings: {
      categories
    },
    updated_at: new Date().toISOString()
  })
  .eq('id', organization.id)
```

## Category Management

### Editing Category Names
1. Click the edit icon next to any category
2. Type the new name
3. Press Enter to save or Escape to cancel
4. Empty names on new categories will remove them

### Adding Sub-categories
1. Click "Add a new sub-category" link
2. Enter the category name
3. Select the productivity level
4. Changes are saved when clicking "Save Changes"

### Changing Productivity Levels
1. Click any dropdown to see productivity options
2. Select the desired level
3. Changes are applied immediately in the UI
4. Persist when clicking "Save Changes"

## Design Details

### Visual Hierarchy
- **Group headers**: Bold font weight
- **Category names**: Regular text, gray-700
- **Dropdowns**: 160px fixed width
- **Edit buttons**: Subtle gray, visible on hover

### Color Coding
Each productivity level has distinct colors:
- Focus Work: `bg-blue-100` / `text-blue-600`
- Other Work: `bg-cyan-100` / `text-cyan-600`
- Neutral: `bg-gray-100` / `text-gray-600`
- Personal: `bg-purple-100` / `text-purple-600`
- Distracting: `bg-orange-100` / `text-orange-600`

### Responsive Design
- Single column on mobile/tablet
- Two columns on desktop (lg breakpoint)
- Scrollable content area
- Fixed header and footer

## Accessibility

- Proper ARIA labels on all interactive elements
- Keyboard navigation support
- Focus management for inline editing
- Escape key support for canceling edits
- Disabled states during save operations

## Performance

- Efficient state updates using React's functional updates
- Single database call for saving all changes
- Optimistic UI updates
- Minimal re-renders using proper state structure

## Future Enhancements

1. **Bulk Operations**:
   - Select multiple categories
   - Apply productivity level to selection
   - Delete multiple sub-categories

2. **Import/Export**:
   - Export category settings as JSON
   - Import from template or file
   - Share configurations between organizations

3. **Smart Categorization**:
   - AI-powered suggestions based on app names
   - Auto-categorization rules
   - Pattern matching for new apps

4. **Analytics**:
   - Show usage statistics per category
   - Productivity impact of category changes
   - Historical category performance

## Dependencies

- `@radix-ui/react-dialog`: Modal functionality
- `@radix-ui/react-select`: Dropdown components
- `lucide-react`: Icons (X, ChevronDown, Edit2, Plus)
- `sonner`: Toast notifications
- `@supabase/supabase-js`: Database operations
