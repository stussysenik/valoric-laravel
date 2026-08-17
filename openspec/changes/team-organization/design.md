# Design: Team & Organization

> Design decisions for the Team & Organization change.

---

## 1. Role Hierarchy

| Role | View | Create | Edit | Manage Members | Manage Org |
|---|---|---|---|---|---|
| owner | ✓ | ✓ | ✓ | ✓ | ✓ |
| admin | ✓ | ✓ | ✓ | ✓ | ✗ |
| member | ✓ | ✓ | ✓ | ✗ | ✗ |
| viewer | ✓ | ✗ | ✗ | ✗ | ✗ |

## 2. Organization Policy

```php
// app/Policies/OrganizationPolicy.php
class OrganizationPolicy
{
    public function view(User $user, Organization $org): bool
    {
        return $org->hasMember($user);
    }

    public function update(User $user, Organization $org): bool
    {
        return $org->userRole($user)?->isOwner();
    }

    public function manageMembers(User $user, Organization $org): bool
    {
        return in_array($org->userRole($user)?->value, ['owner', 'admin']);
    }

    public function createProject(User $user, Organization $org): bool
    {
        return in_array($org->userRole($user)?->value, ['owner', 'admin', 'member']);
    }
}
```

## 3. Membership Invitation Flow

```
Owner enters email → OrganizationController@invite
    → User exists?
        → Yes: Create membership (pending) + Notification
        → No: Create Invitation record + Send email
    → Invited user clicks link in email
    → If pending membership: Accept → status = active
    → If invitation: Redirect to signup → Auto-accept on account creation
```

## 4. Organization Switcher

```tsx
// resources/js/Components/UI/OrganizationSwitcher.tsx
export default function OrganizationSwitcher() {
  const { currentOrg, organizations, switchOrg } = useOrganization();

  return (
    <Dropdown>
      <Dropdown.Trigger>
        <Button variant="ghost">
          {currentOrg ? currentOrg.name : 'Personal'}
        </Button>
      </Dropdown.Trigger>
      <Dropdown.Content>
        <Dropdown.Item onClick={() => switchOrg(null)}>
          Personal
        </Dropdown.Item>
        {organizations.map(org => (
          <Dropdown.Item key={org.id} onClick={() => switchOrg(org)}>
            {org.name}
          </Dropdown.Item>
        ))}
      </Dropdown.Content>
    </Dropdown>
  );
}
```

## 5. Database Tables

```sql
-- Already in foundation migration:
-- organizations, organization_user (with role)

-- New: invitations
invitations: id, organization_id, email, role, token,
             invited_by, accepted_at (nullable), created_at

-- New: audit_logs
audit_logs: id, organization_id, actor_id, action,
            target_type, target_id, metadata (jsonb), created_at
```

## 6. UI Components

- `OrganizationSwitcher` — Dropdown in top bar
- `MemberList` — Table of organization members with role badges
- `InviteForm` — Email input + role select
- `RoleBadge` — Colored badge showing member role
- `AuditLog` — Chronological action feed
- `OrganizationSettings` — Org name, slug, danger zone

## 7. Context Resolution

The current organization is stored in a session key (`current_organization_id`). Middleware resolves this and shares it with all Inertia requests. When null, the user is in "personal" context.
