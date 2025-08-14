# TrackTimely Web App

A modern time tracking application built with Next.js 14 App Router, TypeScript, and Supabase.

## Supabase Configuration

This project uses a comprehensive Supabase setup with multiple client configurations optimized for different use cases:

### Client Files

- **`lib/supabase/client.ts`** - Browser client singleton for client components
- **`lib/supabase/server.ts`** - Server client for Server Components and Server Actions
- **`lib/supabase/middleware.ts`** - Middleware client for auth session management
- **`lib/supabase/hooks.ts`** - React hooks for auth, profile, and real-time data
- **`lib/supabase/auth-helpers.ts`** - Authentication utilities and route protection
- **`lib/supabase/types.ts`** - TypeScript types extracted from database schema
- **`lib/database.types.ts`** - Generated database types from Supabase CLI

### Usage Examples

#### Browser Client (Client Components)
```tsx
'use client'
import { createClient } from '@/lib/supabase/client'

function MyComponent() {
  const supabase = createClient()
  // Use for client-side operations
}
```

#### Server Client (Server Components)
```tsx
import { createClient } from '@/lib/supabase/server'

async function ServerComponent() {
  const supabase = createClient()
  const { data } = await supabase.from('projects').select('*')
  // Server-side data fetching
}
```

#### Server Actions
```tsx
import { createClientAction } from '@/lib/supabase/server'

async function updateProject(formData: FormData) {
  'use server'
  const supabase = createClientAction()
  // Server action with cookie writing capabilities
}
```

#### Authentication Hooks
```tsx
'use client'
import { useAuth, useProfile, useOrganization } from '@/lib/supabase/hooks'

function Dashboard() {
  const { user, loading } = useAuth()
  const { profile } = useProfile()
  const { organization } = useOrganization()
  
  if (loading) return <div>Loading...</div>
  // Component logic
}
```

#### Route Protection
```tsx
import { requireAuth, requireAdmin } from '@/lib/supabase/auth-helpers'

async function AdminPage() {
  const { user, profile, organization } = await requireAdmin()
  // Admin-only page content
}
```

#### Real-time Subscriptions
```tsx
'use client'
import { useRealtime } from '@/lib/supabase/hooks'

function TaskList() {
  const { data: tasks, loading } = useRealtime<Task>(
    'tasks',
    { column: 'project_id', value: projectId }
  )
  // Real-time task updates
}
```

### Authentication Flow

1. **Login/Signup** - Use `authClient` or `authActions` helpers
2. **OAuth Callback** - Handled by `/auth/callback/route.ts`
3. **Session Management** - Automatic via middleware
4. **Route Protection** - Server-side guards with redirects

### Type Safety

All database operations are fully typed using generated types:

```tsx
import { Project, TaskInsert, UserRole } from '@/lib/supabase/types'

const createTask = async (task: TaskInsert): Promise<Task> => {
  // Fully typed database operations
}
```

### Environment Variables

Required environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Best Practices

1. **Client vs Server**: Use appropriate client for each context
2. **Type Safety**: Always use generated types for database operations
3. **Route Protection**: Implement server-side auth guards
4. **Real-time**: Use hooks for live data updates
5. **Error Handling**: Implement comprehensive error boundaries
6. **Performance**: Leverage server components for initial data loading

### Database Schema

The application includes comprehensive types for:
- Organizations with subscription management
- User profiles with roles and permissions
- Projects with time tracking and billing
- Tasks with assignments and status tracking
- Time entries with manual and automatic tracking
- Activity logs for productivity analysis
- Daily summaries for reporting
- App categories for productivity scoring
- Integrations with external services
- Team invitations with token-based flow

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Generate types (when database schema changes)
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/database.types.ts
```

This setup provides a production-ready foundation for building scalable time tracking applications with Supabase and Next.js 14.