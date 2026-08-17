# Tasks: Team & Organization

> Implementation tasks for the Team & Organization change.

---

## Task 1: Organization CRUD
- **Acceptance**: User can create and manage organizations
- **Verify**: Feature test validates creation and authorization
- **Files**: `app/Http/Controllers/OrganizationController.php`, `app/Http/Requests/StoreOrganizationRequest.php`, `app/Policies/OrganizationPolicy.php`

### Sub-tasks:
- [ ] Create `StoreOrganizationRequest` (name validation)
- [ ] Create `OrganizationController` (index, create, store, show, edit, update, destroy)
- [ ] Create `OrganizationPolicy` with role-based checks
- [ ] Auto-create owner membership on organization creation
- [ ] Add slug generation
- [ ] Add routes

---

## Task 2: Membership Management
- **Acceptance**: Owners/admins can invite and manage members
- **Verify**: Feature test validates invite, accept, remove, role change
- **Files**: `app/Http/Controllers/MembershipController.php`, `app/Notifications/OrganizationInvite.php`

### Sub-tasks:
- [ ] Create `MembershipController@invite`
- [ ] Create `MembershipController@accept`
- [ ] Create `MembershipController@decline`
- [ ] Create `MembershipController@remove`
- [ ] Create `MembershipController@updateRole`
- [ ] Create `OrganizationInvite` notification (mail + database)
- [ ] Add routes nested under organizations

---

## Task 3: Invitation System
- **Acceptance**: Non-users can be invited via email
- **Verify**: Test validates invitation email and signup auto-accept
- **Files**: `app/Models/Invitation.php`, `database/migrations/_create_invitations_table.php`

### Sub-tasks:
- [ ] Create `invitations` migration
- [ ] Create `Invitation` model
- [ ] Generate unique token for each invitation
- [ ] Send invitation email with signed URL
- [ ] Auto-accept invitation on user signup (match by email)

---

## Task 4: Organization-Scoped Projects
- **Acceptance**: Projects can be created within organizations
- **Verify**: Test validates org members can access org projects
- **Files**: `app/Http/Controllers/ProjectController.php`, `app/Http/Requests/StoreProjectRequest.php`

### Sub-tasks:
- [ ] Update `StoreProjectRequest` to accept `organization_id`
- [ ] Update `ProjectController@store` to handle org context
- [ ] Add authorization check (user can create in org?)
- [ ] Update project list to show org projects when in org context

---

## Task 5: Organization Switcher UI
- **Acceptance**: User can switch between personal and org contexts
- **Verify**: Switcher updates UI to show correct projects
- **Files**: `resources/js/Components/UI/OrganizationSwitcher.tsx`, `app/Http/Middleware/ResolveOrganization.php`

### Sub-tasks:
- [ ] Create `ResolveOrganization` middleware
- [ ] Store current org in session
- [ ] Create `OrganizationSwitcher` component
- [ ] Add org context to shared Inertia props
- [ ] Style with design tokens

---

## Task 6: Audit Log
- **Acceptance**: Organization actions are logged and visible
- **Verify**: Test validates audit entries on membership changes
- **Files**: `database/migrations/_create_audit_logs_table.php`, `app/Models/AuditLog.php`, `app/Services/Organization/AuditService.php`

### Sub-tasks:
- [ ] Create `audit_logs` migration
- [ ] Create `AuditLog` model
- [ ] Create `AuditService` with `log()` method
- [ ] Wire audit logging into membership actions
- [ ] Create audit log page (chronological feed)
- [ ] Style with design tokens

---

## Task 7: Member Management UI
- **Acceptance**: Owners/admins can see and manage members
- **Verify**: Pages render correctly with role badges
- **Files**: `resources/js/Pages/Organizations/Members.tsx`, `resources/js/Components/Organizations/MemberList.tsx`

### Sub-tasks:
- [ ] Create member list page with role badges
- [ ] Create invite form (email + role select)
- [ ] Add remove/change-role actions
- [ ] Show pending invitations
- [ ] Style with design tokens
