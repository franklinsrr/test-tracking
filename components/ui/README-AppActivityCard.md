# AppActivityCard Component

A React component for displaying app/website usage information with interactive hover effects and category movement controls.

## Features

- **App Icon Display**: Shows app icon from URL or falls back to first letter with colorful background
- **Time Formatting**: Displays duration in human-readable format (e.g., "1h 13m", "45m 12s")
- **Hover Effects**: Shows "More Details" in purple when hovered
- **Arrow Controls**: Left/right arrows appear on hover for category movement
- **Responsive Design**: Clean card layout with subtle shadows
- **Accessibility**: Proper ARIA labels and keyboard navigation support

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `appName` | `string` | ✅ | Name of the app or website |
| `iconUrl` | `string` | ❌ | URL to app icon image (optional) |
| `duration` | `number` | ✅ | Duration in seconds |
| `category` | `'focus' \| 'other' \| 'neutral' \| 'distracting'` | ❌ | Category of the app (default: 'neutral') |
| `onMoveLeft` | `() => void` | ❌ | Callback when left arrow is clicked |
| `onMoveRight` | `() => void` | ❌ | Callback when right arrow is clicked |

## Usage

### Basic Usage

```tsx
import { AppActivityCard } from '@/components/ui/app-activity-card'

function MyComponent() {
  return (
    <AppActivityCard
      appName="figma.com"
      duration={4380} // 1h 13m
      category="focus"
    />
  )
}
```

### With Icon and Movement Controls

```tsx
<AppActivityCard
  appName="VS Code"
  iconUrl="/icons/vscode.png"
  duration={2712} // 45m 12s
  category="focus"
  onMoveLeft={() => console.log('Move to previous category')}
  onMoveRight={() => console.log('Move to next category')}
/>
```

### Without Icon (Uses Letter Fallback)

```tsx
<AppActivityCard
  appName="Gmail"
  duration={1337} // 22m 17s
  category="other"
  onMoveLeft={() => moveToPreviousCategory('Gmail')}
  onMoveRight={() => moveToNextCategory('Gmail')}
/>
```

## Time Format Examples

The component automatically formats durations:

- `45` seconds → "45s"
- `1532` seconds → "25m 32s"
- `4380` seconds → "1h 13m"
- `7893` seconds → "2h 11m" (seconds are omitted when hours are present)

## Hover Behavior

- **Default State**: Shows app icon, name, and duration
- **Hover State**: 
  - Duration text changes to "More Details" in purple (#8B5CF6)
  - Left/right arrows fade in with scale animation
  - Arrows turn purple and get background on hover
  - Card shadow increases slightly

## Styling

The component uses Tailwind CSS classes for styling:

- **Card**: White background with subtle border and shadow
- **Icon**: Circular with colorful background based on app name hash
- **Typography**: Clean, readable font sizes
- **Colors**: Purple theme (#8B5CF6) for interactive elements

## Icon Background Colors

When no `iconUrl` is provided, the component generates a consistent color based on the app name:

- Uses a hash of the app name to pick from 10 predefined colors
- Same app name will always get the same color
- Colors include: blue, purple, green, yellow, red, pink, indigo, teal, orange, cyan

## Integration Example

Perfect for use in productivity tracking interfaces:

```tsx
// In your Apps & URLs categorization page
function CategoryColumn({ title, apps }) {
  return (
    <div>
      <h2>{title}</h2>
      <div className="space-y-3">
        {apps.map(app => (
          <AppActivityCard
            key={app.id}
            appName={app.name}
            iconUrl={app.iconUrl}
            duration={app.totalTime}
            category={app.category}
            onMoveLeft={() => moveAppToCategory(app.id, 'previous')}
            onMoveRight={() => moveAppToCategory(app.id, 'next')}
          />
        ))}
      </div>
    </div>
  )
}
```

## Dependencies

- React 18+
- Next.js (for Image component)
- Tailwind CSS
- Lucide React (for arrow icons)

## Browser Support

- Modern browsers with CSS Grid and Flexbox support
- Supports hover states on devices that support them
- Graceful fallback for touch devices
