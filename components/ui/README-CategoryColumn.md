# CategoryColumn Component

A React component for displaying categorized app activity cards with smooth animations and auto-sorting functionality.

## Features

- **Column Header**: Category name with total time display
- **Color-coded Progress Bar**: Blue for Focus, Cyan for Other, Gray for Neutral, Pink for Personal
- **Auto-sorting**: Cards automatically sorted by duration (highest first)
- **Smooth Animations**: Powered by framer-motion for enter/exit/move animations
- **Scrollable Container**: Handles overflow with custom scrollbar styling
- **Card Movement**: Left/right arrows to move cards between categories
- **Empty State**: Helpful placeholder when no cards are present

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `category` | `string` | ✅ | Category name to display in header |
| `totalTime` | `number` | ✅ | Total time for this category in seconds |
| `cards` | `CardData[]` | ✅ | Array of card data to display |
| `color` | `'blue' \| 'cyan' \| 'gray' \| 'pink'` | ✅ | Color theme for the column |
| `onCardMove` | `(cardId: string, direction: 'left' \| 'right') => void` | ❌ | Callback when a card needs to be moved |

## CardData Interface

```typescript
interface CardData {
  id: string
  appName: string
  iconUrl?: string
  duration: number
  category?: 'focus' | 'other' | 'neutral' | 'distracting'
}
```

## Color Themes

Each color theme provides consistent styling:

- **Blue** (`focus`): Blue progress bar and text accents
- **Cyan** (`other`): Cyan progress bar and text accents  
- **Gray** (`neutral`): Gray progress bar and text accents
- **Pink** (`distracting`): Pink progress bar and text accents

## Usage

### Basic Usage

```tsx
import { CategoryColumn } from '@/components/ui/category-column'

const focusCards = [
  {
    id: 'vscode-1',
    appName: 'VS Code',
    duration: 7200, // 2 hours
    category: 'focus'
  },
  {
    id: 'figma-1', 
    appName: 'figma.com',
    duration: 3600, // 1 hour
    category: 'focus'
  }
]

function MyComponent() {
  return (
    <CategoryColumn
      category="Focus Work"
      totalTime={10800} // 3 hours total
      cards={focusCards}
      color="blue"
    />
  )
}
```

### With Card Movement

```tsx
const handleCardMove = (cardId: string, direction: 'left' | 'right') => {
  // Logic to move card between categories
  console.log(`Moving card ${cardId} ${direction}`)
}

<CategoryColumn
  category="Focus Work"
  totalTime={10800}
  cards={focusCards}
  color="blue"
  onCardMove={handleCardMove}
/>
```

### Complete Categorization Interface

```tsx
function CategorizationPage() {
  const [categories, setCategories] = useState({
    focus: { cards: [...], color: 'blue' },
    other: { cards: [...], color: 'cyan' },
    neutral: { cards: [...], color: 'gray' },
    distracting: { cards: [...], color: 'pink' }
  })

  const handleCardMove = (cardId, direction) => {
    // Move card between categories with state update
  }

  return (
    <div className="grid grid-cols-4 gap-6">
      <CategoryColumn
        category="Focus Work"
        totalTime={calculateTotal(categories.focus.cards)}
        cards={categories.focus.cards}
        color="blue"
        onCardMove={handleCardMove}
      />
      <CategoryColumn
        category="Other Work"
        totalTime={calculateTotal(categories.other.cards)}
        cards={categories.other.cards}
        color="cyan"
        onCardMove={handleCardMove}
      />
      <CategoryColumn
        category="Neutral"
        totalTime={calculateTotal(categories.neutral.cards)}
        cards={categories.neutral.cards}
        color="gray"
        onCardMove={handleCardMove}
      />
      <CategoryColumn
        category="Personal or Distracting"
        totalTime={calculateTotal(categories.distracting.cards)}
        cards={categories.distracting.cards}
        color="pink"
        onCardMove={handleCardMove}
      />
    </div>
  )
}
```

## Animation Details

The component uses framer-motion for smooth animations:

### Card Enter Animation
- **Initial**: `opacity: 0, y: 20, scale: 0.95`
- **Animate**: `opacity: 1, y: 0, scale: 1`
- **Spring Configuration**: `stiffness: 400, damping: 25`

### Card Exit Animation
- **Exit**: `opacity: 0, x: -100, scale: 0.95`
- **Smooth slide-out** when cards are removed

### Card Hover Animation
- **Scale**: `1.02` on hover
- **Duration**: `0.2s` transition

### Layout Animation
- **Automatic reordering** when cards change position
- **Shared layout animations** between state changes

## Styling Features

### Custom Scrollbar
- Thin scrollbar with gray thumb
- Transparent track background
- Works on all modern browsers

### Responsive Design
- Flexible height container
- Proper overflow handling
- Grid-compatible layout

### Progress Bar Colors
- Dynamic color based on `color` prop
- Full-width visual indicator
- Consistent with category theme

## Performance Optimizations

- **useMemo** for card sorting to prevent unnecessary re-renders
- **transform-gpu** class for hardware acceleration
- **AnimatePresence** with `popLayout` mode for smooth transitions
- Efficient re-rendering with proper key props

## Integration with AppActivityCard

The CategoryColumn works seamlessly with AppActivityCard:

```tsx
// Each card in the column is rendered as:
<AppActivityCard
  appName={card.appName}
  iconUrl={card.iconUrl}
  duration={card.duration}
  category={card.category}
  onMoveLeft={() => onCardMove(card.id, 'left')}
  onMoveRight={() => onCardMove(card.id, 'right')}
/>
```

## Dependencies

- **React 18+**: For modern hooks and concurrent features
- **framer-motion**: For smooth animations and transitions
- **Tailwind CSS**: For styling and responsive design
- **AppActivityCard**: Peer component for individual cards

## Browser Support

- Modern browsers with CSS Grid and Flexbox
- Hardware acceleration support recommended
- Graceful fallback for reduced motion preferences
