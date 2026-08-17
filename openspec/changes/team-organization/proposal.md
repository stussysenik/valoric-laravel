# OpenSpec Change: Team & Organization

> Multi-user organizations with role-based project sharing.

---

## What

Enable users to create Organizations, invite members, and share Projects across the team. Role-based access control (owner, admin, member, viewer) determines who can create, edit, and view projects within an organization.

## Why

B2B customers are Organizations, not individuals. A developer shop needs to share projects across team members with controlled access. Organizations are the foundation for Team and Agency pricing tiers.

## Scope

### In Scope
- Organization CRUD (create, view, update, leave)
- Membership management (invite, accept, remove, change roles)
- Role-based access: owner, admin, member, viewer
- Organization-scoped projects (shared across members)
- Organization switcher in UI (personal vs org context)
- Invitation flow (email-based, with accept/decline)
- Audit log for organization actions

### Out Scope
- SSO/SAML — Phase 4
- Organization-level billing — Phase 3 (billing per user initially)
- Fine-grained permissions beyond roles — Phase 4
- Organization avatar/cover image — Phase 2
- Nested teams/departments — Phase 5

## Success Criteria

- [ ] User can create an Organization
- [ ] User can invite members via email
- [ ] Invited users can accept/decline invitations
- [ ] Organization members can see shared projects
- [ ] Role-based access is enforced (viewers can't edit)
- [ ] User can switch between personal and organization contexts
- [ ] Audit log records membership changes
- [ ] All tests pass
