# Spec: Team & Organization

> Specification delta for the Team & Organization change.

---

## ADDED Requirements

### Requirement: Organization Creation
Users SHALL be able to create Organizations.

#### Scenario: Create organization
- **WHEN** a user submits the organization creation form with a name
- **THEN** an Organization is created
- **AND** the user is set as the owner (membership with role `owner`)
- **AND** the user is redirected to the organization page

#### Scenario: Organization slug
- **WHEN** an Organization is created
- **THEN** a URL-friendly slug is generated from the name
- **AND** the slug is unique (numeric suffix appended if duplicate)

---

### Requirement: Membership Management
Organization owners and admins SHALL be able to manage members.

#### Scenario: Invite member
- **WHEN** an owner/admin invites a user by email
- **AND** the user exists in the system
- **THEN** a membership is created with status `pending`
- **AND** the invited user receives a notification

#### Scenario: Invite new user
- **WHEN** an owner/admin invites an email not in the system
- **THEN** an invitation email is sent
- **AND** on signup with that email, the membership is auto-accepted

#### Scenario: Accept invitation
- **WHEN** a pending member clicks "Accept"
- **THEN** their membership status changes to `active`
- **AND** they gain access to organization projects

#### Scenario: Decline invitation
- **WHEN** a pending member clicks "Decline"
- **THEN** their membership is removed

#### Scenario: Remove member
- **WHEN** an owner/admin removes a member
- **THEN** their membership is deleted
- **AND** they lose access to organization projects

#### Scenario: Change role
- **WHEN** an owner changes a member's role
- **THEN** the membership role is updated
- **AND** the change is logged in the audit log

#### Scenario: Owner cannot be removed
- **WHEN** an attempt is made to remove the owner
- **THEN** the action is refused
- **AND** ownership must be transferred first

---

### Requirement: Role-Based Access Control
Access to organization resources SHALL be determined by membership role.

#### Scenario: Owner has full access
- **WHEN** a user has role `owner`
- **THEN** they can manage members, edit organization, delete organization

#### Scenario: Admin can manage members
- **WHEN** a user has role `admin`
- **THEN** they can invite/remove members and edit projects
- **BUT** they cannot delete the organization or transfer ownership

#### Scenario: Member can edit projects
- **WHEN** a user has role `member`
- **THEN** they can create and edit projects within the organization
- **BUT** they cannot manage members

#### Scenario: Viewer read-only
- **WHEN** a user has role `viewer`
- **THEN** they can view projects and builds
- **BUT** they cannot create, edit, or delete anything

#### Scenario: No membership = no access
- **WHEN** a user has no membership in an organization
- **THEN** they cannot access any organization resources

---

### Requirement: Organization-Scoped Projects
Projects SHALL be scopable to either a user or an organization.

#### Scenario: Personal project
- **WHEN** a user creates a project in their personal context
- **THEN** the project has `user_id` set and `organization_id` is null

#### Scenario: Organization project
- **WHEN** a user creates a project within an organization
- **THEN** the project has `organization_id` set and `user_id` is the creator
- **AND** all organization members can access it (per their role)

#### Scenario: Project visibility
- **WHEN** a user views their project list
- **THEN** they see their personal projects and all projects from organizations they belong to

---

### Requirement: Organization Switcher
Users SHALL be able to switch between personal and organization contexts.

#### Scenario: Switch context
- **WHEN** a user selects an organization from the switcher
- **THEN** the UI updates to show organization-scoped resources
- **AND** the current organization is stored in the session

#### Scenario: Switch back to personal
- **WHEN** a user selects "Personal" from the switcher
- **THEN** the UI shows only their personal projects

---

### Requirement: Audit Log
Organization actions SHALL be recorded in an audit log.

#### Scenario: Membership changes logged
- **WHEN** a member is invited, removed, or role-changed
- **THEN** an `audit_logs` record is created with:
  - actor (who performed the action)
  - action (invite/remove/role_change)
  - target (affected user)
  - timestamp

#### Scenario: Project actions logged
- **WHEN** a project is created, updated, or deleted within an organization
- **THEN** an audit log entry is created

#### Scenario: Audit log visibility
- **WHEN** an owner/admin views the organization audit log
- **THEN** they see a chronological list of all organization actions
