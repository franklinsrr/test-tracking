# Mobile Responsive Apps & URLs Components

This document outlines the mobile responsiveness features implemented for the Apps & URLs page and its components.

## 📱 **Mobile Breakpoints**

- **Small (sm)**: 640px and up
- **Medium (md)**: 768px and up  
- **Large (lg)**: 1024px and up

## 🎯 **Mobile Design Changes**

### **Layout Transformations**

#### **Desktop (lg+)**
- 4-column grid layout
- Sidebar navigation visible
- Full feature set with hover interactions
- Modal dialogs centered on screen

#### **Mobile (< lg)**
- Single column with tabbed interface
- Hidden sidebar (hamburger menu)
- Touch-optimized interactions
- Bottom sheet modals

## 🧩 **Component Architecture**

### **1. Apps & URLs Page (`page.tsx`)**

#### **Mobile-First Responsive Header**
```tsx
{/* Desktop Header */}
<div className="hidden lg:flex items-center justify-between mb-8">
  {/* Full header with instructions */}
</div>

{/* Mobile Header */}
<div className="lg:hidden mb-6">
  {/* Compact header with touch instructions */}
</div>
```

#### **Responsive Action Buttons**
```tsx
<div className="flex gap-2 lg:gap-4">
  <button className="flex-1 lg:flex-none px-3 lg:px-4 py-2 text-sm lg:text-base">
    Sort uncategorized
  </button>
</div>
```

#### **Conditional Layout Rendering**
```tsx
{/* Mobile View - Category Tabs */}
<div className="lg:hidden">
  <MobileCategoryTabs {...props} />
</div>

{/* Desktop View - Category Columns */}
<div className="hidden lg:block">
  <CategoryColumns {...props} />
</div>
```

### **2. Mobile Category Tabs (`mobile-category-tabs.tsx`)**

#### **Features**
- **Tab Navigation**: Horizontal scrolling tabs with category names and totals
- **Swipe Gestures**: Left/right swipe to change categories
- **Progress Bars**: Visual indication of time spent per category
- **Animated Transitions**: Smooth category switching with Framer Motion
- **Touch Indicators**: Visual dots showing current tab position

#### **Key Implementations**
```tsx
// Tab Navigation
<div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
  {categoryKeys.map((key) => (
    <button
      className={`flex-1 px-3 py-2 text-xs font-medium rounded-md ${
        isActive ? 'bg-white shadow-sm' : 'text-gray-600'
      }`}
    >
      <div className="flex flex-col items-center">
        <span className="truncate max-w-[60px]">{category.name}</span>
        <span className="text-xs opacity-75">{formatDuration(total)}</span>
      </div>
    </button>
  ))}
</div>

// Swipe Gesture Handling
const handleTouchEnd = () => {
  if (!touchStart || !touchEnd) return
  
  const distance = touchStart - touchEnd
  const isLeftSwipe = distance > 50
  const isRightSwipe = distance < -50

  if (isLeftSwipe && activeIndex < categoryKeys.length - 1) {
    onTabChange(categoryKeys[activeIndex + 1])
  }
  
  if (isRightSwipe && activeIndex > 0) {
    onTabChange(categoryKeys[activeIndex - 1])
  }
}
```

### **3. Mobile App Activity Card (`mobile-app-activity-card.tsx`)**

#### **Features**
- **Condensed Design**: 14px height with optimized spacing
- **Touch Controls**: Tap to reveal arrow buttons
- **Swipe Gestures**: Direct card movement between categories
- **Visual Feedback**: Active states and touch indicators
- **Accessibility**: Touch targets minimum 44px

#### **Touch Interaction Design**
```tsx
// Main Card Content
<div 
  className="flex items-center p-3 active:bg-gray-50 transition-colors"
  onClick={handlePress}
>
  {/* App icon, name, duration */}
</div>

// Touch Controls Overlay
{showControls && (
  <motion.div className="absolute inset-0 bg-white bg-opacity-95">
    <button className="w-12 h-12 rounded-full">
      <ChevronLeft />
    </button>
    <div className="text-center">
      <div className="text-sm font-medium text-purple-600">Move Card</div>
      <div className="text-xs text-gray-500">Swipe or tap arrows</div>
    </div>
    <button className="w-12 h-12 rounded-full">
      <ChevronRight />
    </button>
  </motion.div>
)}

// Swipe Handling
const handleTouchEnd = () => {
  const distance = touchStart - touchEnd
  const isLeftSwipe = distance > 75
  const isRightSwipe = distance < -75

  if (isLeftSwipe && canMoveRight) onMoveRight()
  if (isRightSwipe && canMoveLeft) onMoveLeft()
}
```

### **4. Bottom Sheet (`bottom-sheet.tsx`)**

#### **Dual Modal System**
```tsx
{/* Desktop Modal (unchanged for lg screens) */}
<div className="hidden lg:block fixed inset-0 z-50">
  <motion.div className="fixed left-[50%] top-[50%]">
    {children}
  </motion.div>
</div>

{/* Mobile Bottom Sheet */}
<div className="lg:hidden fixed inset-0 z-50">
  <motion.div
    initial={{ y: '100%' }}
    animate={{ y: 0 }}
    className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl"
  >
    {children}
  </motion.div>
</div>
```

#### **Bottom Sheet Features**
- **Slide Animation**: Smooth slide-up from bottom
- **Drag Handle**: Visual indicator for drag interaction
- **Drag to Dismiss**: Pull down to close
- **Backdrop Blur**: Maintains context
- **Maximum Height**: Prevents full-screen takeover

### **5. Responsive Modals**

#### **Uncategorized Modal (`uncategorized-modal.tsx`)**

**Desktop Layout**
```tsx
// Two-column layout with current and target category dropdowns
<div className="flex items-center gap-4">
  <Select.Root value={app.currentCategory} disabled>
    {/* Current category */}
  </Select.Root>
  <Select.Root onValueChange={handleChange}>
    {/* Target category */}
  </Select.Root>
</div>
```

**Mobile Layout**
```tsx
// Single column with stacked elements
<div className="flex-col space-y-2">
  <div className="flex items-center gap-4 w-full">
    {/* App info */}
  </div>
  <div className="w-full">
    <Select.Root onValueChange={handleChange}>
      {/* Single category selector */}
    </Select.Root>
  </div>
</div>
```

#### **Manage Categories Modal (`manage-categories-modal.tsx`)**

**Desktop Layout**
```tsx
// Two-column grid with inline editing
<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
  <div className="flex items-center gap-3">
    <span className="flex-1">{category.name}</span>
    <Select.Root className="w-40">
      {/* Productivity level */}
    </Select.Root>
    <button><Edit2 /></button>
  </div>
</div>
```

**Mobile Layout**
```tsx
// Single column with stacked elements
<div className="flex-col space-y-2">
  <div className="w-full">
    <input className="w-full" />
  </div>
  <div className="w-full">
    <Select.Root className="w-full">
      {/* Full-width dropdown */}
    </Select.Root>
  </div>
</div>
```

## 🎨 **Design Patterns**

### **1. Progressive Disclosure**
- Desktop: All features visible
- Mobile: Essential features first, secondary via interaction

### **2. Touch-First Interactions**
- Minimum 44px touch targets
- Visual feedback on interaction
- Gesture-based navigation

### **3. Adaptive Layouts**
- Flex layouts that stack on mobile
- Grid systems with breakpoint awareness
- Conditional rendering based on screen size

### **4. Content Prioritization**
- Critical actions prominent on mobile
- Secondary information hidden or minimized
- Contextual help text adapted for screen size

## 🔧 **Technical Implementation**

### **Responsive Utilities**
```tsx
// Conditional Rendering
<div className="hidden lg:block">Desktop Only</div>
<div className="lg:hidden">Mobile Only</div>

// Responsive Classes
className="flex-1 lg:flex-none px-3 lg:px-4 text-sm lg:text-base"

// Breakpoint-specific Grids
className="grid grid-cols-1 lg:grid-cols-4 gap-2 lg:gap-6"
```

### **Touch Event Handling**
```tsx
const [touchStart, setTouchStart] = useState<number | null>(null)
const [touchEnd, setTouchEnd] = useState<number | null>(null)

const handleTouchStart = (e: React.TouchEvent) => {
  setTouchEnd(null)
  setTouchStart(e.targetTouches[0].clientX)
}

const handleTouchMove = (e: React.TouchEvent) => {
  setTouchEnd(e.targetTouches[0].clientX)
}

const handleTouchEnd = () => {
  if (!touchStart || !touchEnd) return
  const distance = touchStart - touchEnd
  const isSignificantSwipe = Math.abs(distance) > 50
  
  if (isSignificantSwipe) {
    // Handle swipe action
  }
}
```

### **Animation with Framer Motion**
```tsx
// Tab Content Transitions
<AnimatePresence mode="wait">
  <motion.div
    key={`${activeTab}-cards`}
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.2 }}
  >
    {content}
  </motion.div>
</AnimatePresence>

// Bottom Sheet Animation
<motion.div
  initial={{ y: '100%' }}
  animate={{ y: 0 }}
  exit={{ y: '100%' }}
  transition={{ type: 'spring', damping: 30, stiffness: 300 }}
>
  {children}
</motion.div>
```

## 📊 **Performance Considerations**

### **1. Conditional Loading**
- Mobile components only loaded on mobile devices
- Desktop components hidden with `display: none` on mobile
- Optimized bundle size through conditional imports

### **2. Touch Performance**
- Passive event listeners for scroll performance
- Debounced touch handlers to prevent excessive calls
- Hardware acceleration for animations

### **3. Memory Management**
- Cleanup touch event listeners on unmount
- Efficient re-renders with proper dependency arrays
- Memoized calculations for responsive values

## 🧪 **Testing Strategy**

### **1. Responsive Testing**
```bash
# Test different viewport sizes
npm run dev
# Then use browser dev tools to test:
# - Mobile S (320px)
# - Mobile M (375px) 
# - Mobile L (425px)
# - Tablet (768px)
# - Desktop (1024px+)
```

### **2. Touch Testing**
- Test on actual devices when possible
- Verify touch target sizes (minimum 44px)
- Validate swipe gesture sensitivity
- Check tap vs long press behaviors

### **3. Performance Testing**
- Monitor bundle size impact
- Test animation performance on low-end devices
- Validate memory usage during navigation

## 🚀 **Future Enhancements**

### **1. Planned Features**
- [ ] Haptic feedback for touch interactions
- [ ] Voice commands for accessibility
- [ ] Offline support for mobile PWA
- [ ] Enhanced gesture recognition

### **2. Optimization Opportunities**
- [ ] Implement virtual scrolling for large lists
- [ ] Add skeleton loading states
- [ ] Optimize images for mobile bandwidth
- [ ] Implement service worker caching

### **3. Accessibility Improvements**
- [ ] Screen reader announcements for swipe actions
- [ ] High contrast mode support
- [ ] Reduced motion preferences
- [ ] Voice navigation support

## 🛠 **Development Guidelines**

### **1. Mobile-First Approach**
```css
/* Start with mobile styles */
.component {
  /* Mobile styles here */
}

/* Add desktop enhancements */
@media (min-width: 1024px) {
  .component {
    /* Desktop styles here */
  }
}
```

### **2. Touch Target Guidelines**
- Minimum 44px x 44px for interactive elements
- Adequate spacing between touch targets (8px minimum)
- Clear visual feedback for touch interactions

### **3. Content Strategy**
- Prioritize essential content on mobile
- Use progressive disclosure for secondary features
- Maintain context during navigation

### **4. Performance Best Practices**
- Lazy load non-critical components
- Use CSS transforms for animations
- Minimize DOM manipulations during gestures
- Test on actual devices regularly

This mobile responsive implementation ensures that the Apps & URLs page provides an excellent user experience across all device sizes while maintaining the full functionality of the desktop version.
