# OpenSpec Change: Foundation

> The initial scaffolding of Valoric Laravel Edition. Establishes the project skeleton, core models, and first pipeline.

---

## What

Scaffold the Laravel 11 project with Inertia.js, establish the core database schema (Users, Projects, Sources, Pipelines, Builds, Generations), implement authentication via GitHub OAuth, and build the first deterministic pipeline: SQL → Laravel Migrations.

## Why

Before we can generate code, we need a platform that can receive input, process it, and store output. The foundation is the minimal vertical slice that proves the architecture: a user signs in, creates a project, pastes SQL, gets migrations.

## Scope

### In Scope
- Laravel 11 project setup with Inertia.js + React
- Database migrations for all core models
- GitHub OAuth authentication (Laravel Socialite)
- Project CRUD (create, view, list)
- Source creation (SQL DDL input)
- First pipeline: SQL → Laravel Migrations
- Build storage and display
- Basic Dashboard with project list
- Design system tokens (Tailwind config)
- Empty state components

### Out of Scope
- AI generation (Phase 2)
- Credit system (Phase 2)
- Build export / ZIP (Phase 2)
- Team/Organization (Phase 3)
- Store/Marketplace (Phase 3)
- API (Phase 4)
- Visual pipeline editor (Phase 4)

## Success Criteria

- [ ] `composer install && npm install && php artisan migrate` produces a working app
- [ ] User can sign in via GitHub
- [ ] User can create a project
- [ ] User can paste SQL DDL and generate Laravel migrations
- [ ] Generated migrations are displayed in the UI
- [ ] All tests pass (`pest` green)
- [ ] Design tokens are applied (no magic values)
