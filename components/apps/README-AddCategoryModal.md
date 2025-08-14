# AddCategoryModal Component

A clean modal interface for adding new categories or sub-categories to TimeFlows productivity tracking.

## Features

### Modal Design
- **Compact modal** with clean design matching app aesthetic
- **Simple form layout** with clear labels and inputs
- **Backdrop blur** effect for focus
- **Proper form validation** with error messages

### Form Fields
1. **Top-level Category Dropdown**: Select from existing category groups
2. **Category Name Input**: Text input with validation
3. **Default Productivity Level Dropdown**: Select productivity classification
4. **Action Buttons**: Blue "Create category" and gray "Cancel"

### Productivity Level Options
- **Focus Work** (Blue) - Most productive activities
- **Other Work** (Cyan) - Secondary work activities
- **Neutral** (Gray) - Neither productive nor distracting
- **Personal** (Purple) - Personal activities
- **Distracting** (Orange) - Distracting activities

## Usage

```tsx
import { AddCategoryModal } from '@/components/apps/add-category-modal'

function MyComponent() {
  const [open, setOpen] = useState(false)

  const handleCategoryAdded = (category) => {
    console.log('New category:', category)
    // Update your categories state
    updateCategories(category)
  }

  return (
    <>
      <button onClick={() => setOpen(true)}>
        Add Category
      </button>

      <AddCategoryModal
        open={open}
        onOpenChange={setOpen}
        onCategoryAdded={handleCategoryAdded}
        defaultTopLevelCategory="Business"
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
| `onCategoryAdded` | `(category: NewCategory) => void` | Callback with new category data |
| `defaultTopLevelCategory` | `string` | Pre-select a top-level category |

## Data Types

```typescript
interface NewCategory {
  topLevelCategory: string
  name: string
  productivityLevel: string
}

interface FormErrors {
  topLevelCategory?: string
  name?: string
  productivityLevel?: string
}
```

## Form Validation

### Category Name Validation
- **Required**: Cannot be empty
- **Minimum Length**: At least 2 characters
- **Maximum Length**: Less than 50 characters
- **Trimmed**: Leading/trailing spaces removed

### Top-level Category Validation
- **Required**: Must select a category group
- **Predefined Options**: Only existing groups allowed

### Productivity Level Validation
- **Required**: Must select a level
- **Default**: "Neutral" is pre-selected

### Error Display
- **Inline errors**: Red text below each field
- **Field highlighting**: Red border on invalid fields
- **Real-time clearing**: Errors clear when user starts typing

## State Management

```typescript
const [formData, setFormData] = useState({
  topLevelCategory: defaultTopLevelCategory || '',
  name: '',
  productivityLevel: 'neutral'
})
const [errors, setErrors] = useState({})
const [isSubmitting, setIsSubmitting] = useState(false)
```

### Form Reset
- Form resets on successful submission
- Form resets when modal closes
- Validation errors cleared on reset

## Accessibility

- **Proper labels**: All form fields have associated labels
- **ARIA attributes**: Select components have proper ARIA labels
- **Keyboard navigation**: Full keyboard support
- **Focus management**: Proper focus on modal open
- **Disabled states**: Form disabled during submission

## Visual Design

### Form Styling
- **Consistent spacing**: 20px between form sections
- **Input styling**: Rounded corners, proper padding
- **Focus states**: Blue focus ring matching brand
- **Disabled states**: Reduced opacity when submitting

### Button Design
- **Create button**: Blue background (`bg-blue-600`)
- **Cancel button**: White background with border
- **Loading state**: "Creating..." text with disabled state
- **Hover effects**: Darker colors on hover

### Color Indicators
- **Productivity levels**: Colored dots in dropdown
- **Selected value**: Shows color indicator in trigger
- **Consistent colors**: Match main category management

## Integration with ManageCategoriesModal

The component integrates seamlessly with the category management system:

```typescript
// From ManageCategoriesModal
const handleCategoryAdded = (newCategory) => {
  const categoryItem = {
    name: newCategory.name,
    value: newCategory.productivityLevel,
    isEditing: false,
    isNew: false
  }

  setCategories(prev => ({
    ...prev,
    [newCategory.topLevelCategory]: {
      ...prev[newCategory.topLevelCategory],
      categories: [...(prev[newCategory.topLevelCategory]?.categories || []), categoryItem]
    }
  }))
}
```

## Success Flow

1. User fills out form
2. Validation passes
3. `onCategoryAdded` callback fired with category data
4. Success toast shown
5. Form resets and modal closes
6. Parent component updates categories state

## Error Handling

- **Validation errors**: Shown inline with specific messages
- **Network errors**: Generic toast error message
- **Form submission**: Prevented if validation fails
- **Modal close**: Blocked during submission

## Performance

- **Efficient validation**: Only validates changed fields
- **Minimal re-renders**: Proper state management
- **Form reset**: Clean state on modal close
- **Memory cleanup**: No memory leaks

## Future Enhancements

1. **Duplicate Detection**:
   - Check for existing category names
   - Suggest similar categories
   - Prevent duplicates within groups

2. **Smart Defaults**:
   - Suggest productivity level based on name
   - Auto-complete category names
   - Recent categories quick-select

3. **Bulk Creation**:
   - Add multiple categories at once
   - CSV import functionality
   - Template-based creation

4. **Advanced Validation**:
   - Custom validation rules
   - Name formatting suggestions
   - Real-time name availability

## Dependencies

- `@radix-ui/react-dialog`: Modal functionality
- `@radix-ui/react-select`: Dropdown components
- `lucide-react`: Icons (X, ChevronDown)
- `sonner`: Toast notifications
