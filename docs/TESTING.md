# TimeFlows Testing Guide

This document provides a comprehensive overview of the testing setup and test coverage for the TimeFlows application.

## 🧪 Testing Stack

- **Jest**: JavaScript testing framework
- **React Testing Library**: React component testing utilities
- **@testing-library/jest-dom**: Custom Jest matchers for DOM testing
- **@testing-library/user-event**: User interaction simulation
- **jest-environment-jsdom**: DOM environment for Jest

## 📁 Test Structure

```
__tests__/
├── utils/
│   └── test-utils.tsx          # Test utilities, mocks, and helpers
├── dashboard/
│   └── dashboard.test.tsx      # Dashboard data loading tests
├── components/
│   └── stat-card.test.tsx      # StatCard component tests
├── realtime/
│   ├── realtime-context.test.tsx  # Real-time context tests
│   └── use-realtime.test.tsx       # Real-time hooks tests
├── timer/
│   ├── timer-context.test.tsx      # Timer context tests
│   └── timer-modal.test.tsx        # Timer modal component tests
├── projects/
│   ├── project-actions.test.ts     # Project CRUD actions tests
│   └── project-form.test.tsx       # Project form component tests
└── team/
    ├── team-actions.test.ts        # Team management actions tests
    └── invite-member-modal.test.tsx # Team invitation tests
```

## 🎯 Test Coverage Areas

### 1. Dashboard Data Loading
- **File**: `__tests__/dashboard/dashboard.test.tsx`
- **Coverage**:
  - Initial data loading from Supabase
  - Server-side data fetching
  - Error handling and fallback states
  - Data formatting and display
  - Loading states

### 2. Real-time Updates
- **Files**: 
  - `__tests__/realtime/realtime-context.test.tsx`
  - `__tests__/realtime/use-realtime.test.tsx`
- **Coverage**:
  - Supabase real-time subscription setup
  - Activity log updates
  - Team member status changes
  - User statistics updates
  - Subscription cleanup
  - Error handling

### 3. Timer Functionality
- **Files**:
  - `__tests__/timer/timer-context.test.tsx`
  - `__tests__/timer/timer-modal.test.tsx`
- **Coverage**:
  - Timer start/stop/reset functionality
  - Time persistence in localStorage
  - Project and task selection
  - Timer session saving
  - Keyboard shortcuts
  - Form validation

### 4. Project Management
- **Files**:
  - `__tests__/projects/project-actions.test.ts`
  - `__tests__/projects/project-form.test.tsx`
- **Coverage**:
  - Project CRUD operations
  - Form validation
  - Error handling
  - Loading states
  - User interactions

### 5. Team Management
- **Files**:
  - `__tests__/team/team-actions.test.ts`
  - `__tests__/team/invite-member-modal.test.tsx`
- **Coverage**:
  - Team member invitations
  - Role management
  - Email validation
  - Permission handling
  - Invitation lifecycle

## 🛠️ Test Utilities

### Mock Data
- `mockUser`: Sample user object
- `mockActivityLog`: Sample activity log entry
- `mockTeamMember`: Sample team member data
- `mockProject`: Sample project data
- `mockDailyStats`: Sample daily statistics

### Mock Functions
- `createMockSupabaseClient()`: Creates a mocked Supabase client
- `mockTimerContext`: Mocked timer context values
- `mockRealtimeContext`: Mocked real-time context values

### Render Helpers
```typescript
renderWithProviders(ui, {
  withTimer: true,      // Include TimerProvider
  withRealtime: true,   // Include RealtimeProvider
  user: mockUser,       // Custom user data
  teamId: 'team-id'     // Team ID for real-time
})
```

### Data Generators
- `generateMockActivities(count)`: Generate multiple activity logs
- `generateMockTeamMembers(count)`: Generate multiple team members

## 🚀 Running Tests

### Basic Commands
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests for CI (no watch)
npm run test:ci
```

### Running Specific Tests
```bash
# Run dashboard tests only
npm test dashboard

# Run timer tests only
npm test timer

# Run a specific test file
npm test timer-context.test.tsx
```

## 🔧 Configuration

### Jest Configuration
- **File**: `jest.config.js`
- Uses Next.js Jest configuration
- Custom module mappings for `@/*` paths
- JSDOM test environment
- Babel transformation for TypeScript/JSX

### Setup File
- **File**: `jest.setup.js`
- Imports `@testing-library/jest-dom` matchers
- Sets up global mocks for Next.js, Supabase, and Framer Motion
- Provides Request/Response polyfills

## 📊 Test Patterns

### Component Testing
```typescript
it('renders component correctly', () => {
  renderWithProviders(<MyComponent />)
  
  expect(screen.getByText('Expected Text')).toBeInTheDocument()
})
```

### User Interaction Testing
```typescript
it('handles user interaction', async () => {
  const user = userEvent.setup()
  renderWithProviders(<MyComponent />)
  
  await user.click(screen.getByRole('button'))
  
  expect(mockFunction).toHaveBeenCalled()
})
```

### Async Testing
```typescript
it('handles async operations', async () => {
  renderWithProviders(<MyComponent />)
  
  await waitFor(() => {
    expect(screen.getByText('Loaded Data')).toBeInTheDocument()
  })
})
```

### Mock Testing
```typescript
it('calls API correctly', async () => {
  const mockSupabase = createMockSupabaseClient()
  
  await myFunction()
  
  expect(mockSupabase.from).toHaveBeenCalledWith('table_name')
})
```

## 🎨 Best Practices

### 1. Test Structure
- Organize tests by feature/component
- Use descriptive test names
- Group related tests with `describe` blocks

### 2. Mocking
- Mock external dependencies (Supabase, Next.js)
- Use realistic mock data
- Reset mocks between tests

### 3. Assertions
- Test user-visible behavior, not implementation details
- Use semantic queries (`getByRole`, `getByText`)
- Test accessibility with proper ARIA labels

### 4. Async Handling
- Use `waitFor` for async updates
- Handle loading states
- Test error scenarios

### 5. User Interactions
- Simulate realistic user behavior
- Test keyboard navigation
- Test form validation

## 🐛 Common Issues and Solutions

### 1. Next.js Module Errors
**Problem**: Request/Response not defined
**Solution**: Added polyfills in `jest.setup.js`

### 2. Supabase Mock Issues
**Problem**: Supabase client methods not properly mocked
**Solution**: Created `createMockSupabaseClient` utility

### 3. React Context Testing
**Problem**: Components using context fail
**Solution**: Created `renderWithProviders` helper

### 4. Timer/Async Testing
**Problem**: Timers not advancing in tests
**Solution**: Use `jest.useFakeTimers()` and `jest.advanceTimersByTime()`

## 📈 Coverage Goals

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

### Current Coverage Areas
✅ Component rendering and props  
✅ User interactions and events  
✅ Form validation  
✅ API calls and data fetching  
✅ Error handling  
✅ Loading states  
✅ Real-time subscriptions  
✅ Timer functionality  
✅ Project management  
✅ Team management  

## 🔄 Continuous Integration

Tests are configured to run in CI with:
- No watch mode (`--watchAll=false`)
- Coverage reporting
- Fail on coverage thresholds
- Fail on test failures

## 📝 Writing New Tests

When adding new features:

1. Create test file alongside component/feature
2. Import necessary utilities from `test-utils.tsx`
3. Mock external dependencies
4. Test both happy path and error cases
5. Include accessibility testing
6. Add to this documentation

## 🤝 Contributing

- Follow existing test patterns
- Maintain test coverage above thresholds
- Update this documentation for new patterns
- Review test failures in CI before merging
