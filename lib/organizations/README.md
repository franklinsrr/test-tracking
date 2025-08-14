# Organization Server Actions

This directory contains server actions for managing organizations and the onboarding process.

## Available Actions

### 1. `createOrganization(params)`
Updates an existing organization with onboarding data and marks it as complete.

**Parameters:**
- `name: string` - Organization name
- `website?: string | null` - Organization website (optional)
- `company_size?: string` - Company size range (e.g., "1-10", "11-50")
- `goals?: string` - Organization goals
- `industry?: string | null` - Industry type (optional)

**Returns:**
- `{ success: true }` on success
- `{ error: string }` on failure

**Example:**
```typescript
import { createOrganization } from '@/lib/organizations/actions'

const result = await createOrganization({
  name: 'Acme Corp',
  website: 'https://acme.com',
  company_size: '11-50',
  goals: 'productivity',
  industry: 'Technology'
})

if (result.error) {
  console.error(result.error)
} else {
  // Redirect to dashboard
}
```

### 2. `inviteInitialMembers(members)`
Creates invitation records for team members during onboarding.

**Parameters:**
- `members: Array<{ email: string, role: 'owner' | 'admin' | 'member' | 'viewer' }>`

**Returns:**
- Array of created invitations on success
- `{ error: string }` on failure

**Example:**
```typescript
import { inviteInitialMembers } from '@/lib/organizations/actions'

const result = await inviteInitialMembers([
  { email: 'john@example.com', role: 'admin' },
  { email: 'jane@example.com', role: 'member' }
])

if ('error' in result) {
  console.error(result.error)
} else {
  console.log(`Created ${result.length} invitations`)
}
```

### 3. `checkOnboardingStatus()`
Checks the current user's onboarding status and returns appropriate redirect.

**Returns:**
- `{ status: 'no-org', redirect: '/onboarding' }` - User has no organization
- `{ status: 'incomplete', redirect: '/onboarding' }` - Onboarding not completed
- `{ status: 'complete', redirect: '/dashboard' }` - Onboarding completed

**Example:**
```typescript
import { checkOnboardingStatus } from '@/lib/organizations/actions'
import { redirect } from 'next/navigation'

// In a Server Component or Route Handler
const status = await checkOnboardingStatus()
redirect(status.redirect)
```

## Usage in Components

### Server Components
```typescript
import { checkOnboardingStatus } from '@/lib/organizations/actions'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({ children }) {
  const status = await checkOnboardingStatus()
  
  if (status.status !== 'complete') {
    redirect(status.redirect)
  }
  
  return <>{children}</>
}
```

### Client Components
```typescript
'use client'

import { createOrganization, inviteInitialMembers } from '@/lib/organizations/actions'
import { useRouter } from 'next/navigation'

export function OnboardingForm() {
  const router = useRouter()
  
  async function handleSubmit(formData: FormData) {
    // Update organization
    const orgResult = await createOrganization({
      name: formData.get('name') as string,
      website: formData.get('website') as string,
      company_size: formData.get('company_size') as string,
      goals: formData.get('goals') as string,
      industry: formData.get('industry') as string
    })
    
    if (orgResult.error) {
      toast.error(orgResult.error)
      return
    }
    
    // Invite team members if any
    const members = getInvitesFromFormData(formData)
    if (members.length > 0) {
      const inviteResult = await inviteInitialMembers(members)
      if ('error' in inviteResult) {
        toast.warning('Organization created but failed to send invites')
      }
    }
    
    router.push('/dashboard')
  }
  
  return (
    <form action={handleSubmit}>
      {/* Form fields */}
    </form>
  )
}
```

## Database Schema

These actions interact with the following tables:
- `organizations` - Stores organization data
- `profiles` - User profiles with organization associations
- `invitations` - Pending team member invitations

## Security

All actions include:
- Authentication checks via Supabase Auth
- Role-based access control (RBAC)
- Organization ownership validation
- Proper error handling and logging
