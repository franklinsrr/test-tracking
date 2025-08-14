# Authentication & Authorization Middleware

This module provides middleware functionality for handling authentication and role-based access control in TimeFlows.

## Middleware Flow

The middleware runs on every request and performs the following checks:

### 1. Authentication Check
- Verifies if user is authenticated using Supabase auth
- Redirects unauthenticated users to `/auth/login` when accessing protected routes
- Redirects authenticated users away from auth pages to `/dashboard`

### 2. Profile & Organization Check
For authenticated users accessing protected routes:
- Checks if user has a profile in the database
- Verifies user belongs to an organization
- Ensures organization has completed onboarding
- Redirects to `/onboarding` if any check fails

### 3. Role-Based Access Control
Specific routes are protected by role requirements:

| Route | Required Roles | Description |
|-------|----------------|-------------|
| `/organization` | owner | Organization settings |
| `/dashboard/organization/edit` | owner | Edit organization (legacy) |
| `/dashboard/members/invite` | owner, admin | Invite team members |
| `/dashboard/organizations/edit` | owner, admin | Edit organization details |
| `/dashboard/organizations/billing` | owner, admin | Manage billing |

## Helper Functions

### `requireAuth()`
Server component helper that:
- Ensures user is authenticated
- Loads user profile and organization
- Redirects if not authenticated or onboarding incomplete
- Returns user, profile, and organization data

**Usage:**
```typescript
import { requireAuth } from '@/lib/auth/middleware-helpers'

export default async function ProtectedPage() {
  const { user, profile, organization } = await requireAuth()
  
  return <div>Welcome {user.email} from {organization.name}!</div>
}
```

### `requireRole(allowedRoles)`
Server component helper that:
- Calls `requireAuth()` first
- Checks if user has one of the allowed roles
- Redirects to dashboard if not authorized

**Usage:**
```typescript
import { requireRole } from '@/lib/auth/middleware-helpers'

export default async function AdminOnlyPage() {
  const { profile } = await requireRole(['owner', 'admin'])
  
  return <div>Admin content here</div>
}
```

### Permission Helpers

```typescript
import { permissions } from '@/lib/auth/middleware-helpers'

// Check specific permissions
if (permissions.canManageTeam(profile.role)) {
  // Show team management UI
}
```

## Role Hierarchy

1. **Owner** (Level 4)
   - Full access to all features
   - Can manage organization settings
   - Can transfer ownership
   - Cannot be removed by others

2. **Admin** (Level 3)
   - Can manage team members (except other admins)
   - Can manage projects and settings
   - Cannot change organization core settings
   - Cannot manage billing

3. **Member** (Level 2)
   - Can track time
   - Can manage own projects
   - Can view reports
   - Cannot manage team

4. **Viewer** (Level 1)
   - Read-only access
   - Can view reports and data
   - Cannot make any changes

## Security Considerations

1. **Session Management**: The middleware uses Supabase's session management with secure HTTP-only cookies
2. **Database Queries**: All queries are scoped to the authenticated user's organization
3. **Redirect Loops**: The middleware prevents redirect loops by checking the current path
4. **Performance**: Profile data is cached in the session to minimize database queries

## Adding New Protected Routes

To add a new protected route:

1. Add to the `roleProtectedRoutes` object in `middleware.ts`:
```typescript
const roleProtectedRoutes: Record<string, string[]> = {
  '/your/new/route': ['owner', 'admin'], // Specify allowed roles
  // ... existing routes
}
```

2. The middleware will automatically enforce the role requirements

## Best Practices

1. Always use `requireAuth()` or `requireRole()` in server components
2. Never trust client-side role checks - always verify on the server
3. Use the permission helpers for consistent authorization logic
4. Log authorization failures for security monitoring
