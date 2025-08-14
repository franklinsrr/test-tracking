# Team Management Actions

This module provides server actions for managing team members in TimeFlows.

## Actions

### `inviteTeamMember(email: string, role: 'admin' | 'member' | 'viewer')`

Invites a new team member to the organization.

**Permissions**: Only `owner` and `admin` roles can invite members.

**Validations**:
- Checks if the user is already a member
- Checks if an active invitation already exists
- Normalizes email to lowercase

**Returns**:
```typescript
{ success: true, invitation: Invitation } | { error: string }
```

**Example**:
```typescript
const result = await inviteTeamMember('john@example.com', 'member')
if ('error' in result) {
  toast.error(result.error)
} else {
  toast.success('Invitation sent!')
}
```

### `getTeamMembers()`

Fetches all team members and pending invitations for the organization.

**Returns**: Array of `TeamMemberOrInvitation` sorted by creation date (newest first).

**Example**:
```typescript
const teamData = await getTeamMembers()
const members = teamData.filter(item => item.type === 'member')
const invitations = teamData.filter(item => item.type === 'invitation')
```

### `removeTeamMember(userId: string)`

Soft deletes a team member from the organization.

**Permissions**:
- Only `owner` and `admin` can remove members
- Only `owner` can remove `admin` members
- Cannot remove the organization owner

**Returns**:
```typescript
{ success: true } | { error: string }
```

**Example**:
```typescript
const result = await removeTeamMember('user-id-123')
if (result.error) {
  toast.error(result.error)
} else {
  toast.success('Member removed')
}
```

### `resendInvitation(invitationId: string)`

Extends an invitation's expiration date by 7 days.

**Permissions**: Only `owner` and `admin` roles.

**Returns**:
```typescript
{ success: true, invitation: Invitation } | { error: string }
```

### `cancelInvitation(invitationId: string)`

Permanently deletes a pending invitation.

**Permissions**: Only `owner` and `admin` roles.

**Returns**:
```typescript
{ success: true } | { error: string }
```

### `updateTeamMemberRole(userId: string, newRole: 'admin' | 'member' | 'viewer')`

Updates a team member's role.

**Permissions**: Only `owner` can change roles.

**Validations**:
- Cannot change the owner's role
- User must be in the same organization

**Returns**:
```typescript
{ success: true } | { error: string }
```

## Role Hierarchy

1. **Owner**
   - Full access to all features
   - Can manage all team members
   - Can change member roles
   - Cannot be removed

2. **Admin**
   - Can invite/remove members (except other admins)
   - Can manage most settings
   - Cannot change roles

3. **Member**
   - Standard user access
   - Can track time and manage own data
   - Cannot manage team

4. **Viewer**
   - Read-only access
   - Can view reports and data
   - Cannot make changes

## Database Schema

### Profiles Table
- `id`: UUID (primary key)
- `organization_id`: UUID (foreign key)
- `email`: string
- `full_name`: string (nullable)
- `role`: enum ('owner', 'admin', 'member', 'viewer')
- `deleted_at`: timestamp (for soft delete)
- `created_at`: timestamp
- `updated_at`: timestamp

### Invitations Table
- `id`: UUID (primary key)
- `organization_id`: UUID (foreign key)
- `email`: string
- `role`: string
- `invited_by`: UUID (foreign key to profiles)
- `token`: string (unique)
- `expires_at`: timestamp
- `created_at`: timestamp
- `updated_at`: timestamp

## Security Considerations

1. All actions verify authentication and authorization
2. Organization isolation is enforced at the database level
3. Soft deletes preserve data integrity
4. Invitation tokens are unique and time-limited
5. Email addresses are normalized to prevent duplicates

## Error Handling

All actions follow a consistent error pattern:
- Authentication errors: "Authentication required"
- Permission errors: "Insufficient permissions..."
- Not found errors: "... not found"
- Validation errors: Descriptive messages
- Unexpected errors: Generic message with console logging
