# Tasks: Foundation Change

> Implementation tasks for the Foundation change. Ordered by dependency.

---

## Task 1: Project Setup
- **Acceptance**: Laravel 11 project installs and boots
- **Verify**: `composer install && npm install && php artisan serve` works
- **Files**: `composer.json`, `package.json`, `.env.example`, `vite.config.js`

### Sub-tasks:
- [ ] Create Laravel 11 project via `composer create-project laravel/laravel`
- [ ] Install Inertia.js server-side: `composer require inertiajs/inertia-laravel`
- [ ] Install Inertia.js client: `npm install @inertiajs/react react react-dom`
- [ ] Install Tailwind CSS v4: `npm install tailwindcss @tailwindcss/vite`
- [ ] Configure Vite plugin for React + Tailwind
- [ ] Create `resources/views/app.blade.php` (Inertia entry)
- [ ] Set up `resources/js/app.tsx` (Inertia bootstrap)
- [ ] Configure `routes/web.php` with Inertia middleware

---

## Task 2: Design System Tokens
- **Acceptance**: Tailwind config defines all 12 colors, 6 type sizes, 9 spacing, 5 radii, 5 motion durations
- **Verify**: A test component renders with token classes only (no magic values)
- **Files**: `resources/css/app.css`, `resources/js/Components/UI/TokenTest.tsx`

### Sub-tasks:
- [ ] Define CSS custom properties for all tokens in `@theme`
- [ ] Set up Inter + JetBrains Mono fonts
- [ ] Create base CSS reset (minimal — Tailwind handles most)
- [ ] Verify dark mode works via `light-dark()` or `dark:` variant

---

## Task 3: Database Migrations
- **Acceptance**: All core tables created with correct columns and foreign keys
- **Verify**: `php artisan migrate` runs without errors
- **Files**: `database/migrations/*.php`

### Sub-tasks:
- [ ] Extend `users` table migration (github_id, avatar_url, plan, credits_remaining)
- [ ] Create `organizations` table migration
- [ ] Create `organization_user` pivot migration
- [ ] Create `projects` table migration
- [ ] Create `sources` table migration
- [ ] Create `pipelines` table migration
- [ ] Create `builds` table migration
- [ ] Create `generations` table migration
- [ ] Create `products` table migration
- [ ] Create `purchases` table migration
- [ ] Create `licenses` table migration

---

## Task 4: Eloquent Models
- **Acceptance**: All models have correct relationships, casts, and fillable arrays
- **Verify**: `php artisan tinker` can create models with relationships
- **Files**: `app/Models/*.php`

### Sub-tasks:
- [ ] `User` model — extend with new fields, relationships (projects, organizations, purchases, licenses)
- [ ] `Organization` model — relationships (owner, users, projects)
- [ ] `Project` model — relationships (owner, organization, sources, builds, generations)
- [ ] `Source` model — relationships (project), casts (type enum)
- [ ] `Pipeline` model — relationships (builds), casts (graph as array, status enum)
- [ ] `Build` model — relationships (project, pipeline, source, generation), casts (code as array, stats as array, kind enum)
- [ ] `Generation` model — relationships (project, build), casts (status enum)
- [ ] `Product` model — relationships (pipeline), casts (type enum)
- [ ] `Purchase` model — relationships (user, product)
- [ ] `License` model — relationships (user, product, purchase)
- [ ] Enums: `SourceType`, `PipelineStatus`, `BuildKind`, `GenerationStatus`, `PlanType`, `ProductType`, `MembershipRole`

---

## Task 5: Authentication (GitHub OAuth)
- **Acceptance**: User can sign in via GitHub and is redirected to Dashboard
- **Verify**: Full OAuth flow works in local dev
- **Files**: `config/services.php`, `app/Http/Controllers/Auth/GitHubController.php`, `routes/web.php`

### Sub-tasks:
- [ ] Install Laravel Socialite: `composer require laravel/socialite`
- [ ] Configure GitHub OAuth credentials in `config/services.php`
- [ ] Create `GitHubController` (redirect, callback)
- [ ] Create/update user on callback
- [ ] Add auth routes (`/auth/github/redirect`, `/auth/github/callback`)
- [ ] Create login page (Inertia)
- [ ] Protect routes with `auth` middleware

---

## Task 6: App Layout & Navigation
- **Acceptance**: Authenticated users see a sidebar + top bar with navigation
- **Verify**: Navigation links work, active state is visible
- **Files**: `resources/js/Layouts/AppLayout.tsx`, `resources/js/Components/UI/Sidebar.tsx`, `resources/js/Components/UI/TopBar.tsx`

### Sub-tasks:
- [ ] Create `AppLayout` component (sidebar + top bar + content slot)
- [ ] Create `Sidebar` component (nav links: Dashboard, Projects, Store, Docs)
- [ ] Create `TopBar` component (logo, search placeholder, user menu)
- [ ] Create `UserMenu` dropdown (profile, settings, sign out)
- [ ] Apply design tokens (surface bg, border hairlines, text hierarchy)

---

## Task 7: Dashboard Page
- **Acceptance**: Dashboard shows project list or empty state
- **Verify**: Empty state renders for new users; project list for users with projects
- **Files**: `app/Http/Controllers/DashboardController.php`, `resources/js/Pages/Dashboard/Index.tsx`, `resources/js/Components/UI/EmptyState.tsx`

### Sub-tasks:
- [ ] Create `DashboardController@index`
- [ ] Create `Dashboard/Index.tsx` page
- [ ] Create `EmptyState` component (icon, title, description, action)
- [ ] Create `ProjectCard` component (name, description, link)
- [ ] Wire up Inertia props

---

## Task 8: Project CRUD
- **Acceptance**: User can create, view, and list projects
- **Verify**: Full CRUD flow works; authorization enforced
- **Files**: `app/Http/Controllers/ProjectController.php`, `app/Http/Requests/StoreProjectRequest.php`, `app/Policies/ProjectPolicy.php`, `resources/js/Pages/Projects/*.tsx`

### Sub-tasks:
- [ ] Create `ProjectPolicy` (view, create, update, delete)
- [ ] Create `StoreProjectRequest` (name, description validation)
- [ ] Create `ProjectController` (index, create, store, show)
- [ ] Create `Projects/Index.tsx` page (list with empty state)
- [ ] Create `Projects/Create.tsx` page (form)
- [ ] Create `Projects/Show.tsx` page (project detail with sources/builds)
- [ ] Create `ProjectHeader` component
- [ ] Add routes in `web.php`

---

## Task 9: Source Creation
- **Acceptance**: User can create a SQL DDL source within a project
- **Verify**: Source is stored with correct type and content
- **Files**: `app/Http/Controllers/SourceController.php`, `app/Http/Requests/StoreSourceRequest.php`, `resources/js/Pages/Sources/Create.tsx`

### Sub-tasks:
- [ ] Create `StoreSourceRequest` (type, name, content validation)
- [ ] Create `SourceController@store`
- [ ] Create `Sources/Create.tsx` page (textarea for SQL, pipeline selector)
- [ ] Add source routes (nested under projects)

---

## Task 10: SQL to Migration Pipeline
- **Acceptance**: SQL DDL compiles to Laravel migration files deterministically
- **Verify**: Same SQL produces same output twice; output is valid Laravel migration syntax
- **Files**: `app/Services/Compiler/Compiler.php`, `app/Contracts/PipelineContract.php`, `app/Services/Compiler/Pipelines/SqlToMigrationPipeline.php`, `app/Services/Compiler/IR/Document.php`, `tests/Compiler/SqlToMigrationTest.php`

### Sub-tasks:
- [ ] Create `PipelineContract` interface (name, description, execute)
- [ ] Create `Compiler` service (orchestrates pipeline execution)
- [ ] Create `Document` value object (IR)
- [ ] Create `SqlToMigrationPipeline` implementation
- [ ] Create SQL parser (regex-based, extract tables/columns)
- [ ] Create type mapper (SQL → Laravel column types)
- [ ] Create migration code generator (Blade template or string builder)
- [ ] Create `BuildController@store` (triggers compilation)
- [ ] Write compiler tests (determinism, correctness)

---

## Task 11: Build Display
- **Acceptance**: Builds are displayed with syntax-highlighted code
- **Verify**: Code is readable, copy button works
- **Files**: `resources/js/Components/Builds/CodeBlock.tsx`, `resources/js/Components/Builds/BuildCard.tsx`, `resources/js/Pages/Builds/Show.tsx`

### Sub-tasks:
- [ ] Create `CodeBlock` component (syntax highlighting via Shiki or highlight.js)
- [ ] Create `BuildCard` component (summary card for build list)
- [ ] Create `Builds/Show.tsx` page (full build view with code)
- [ ] Add copy-to-clipboard functionality
- [ ] Style with design tokens

---

## Task 12: Tests & Verification
- **Acceptance**: All tests pass; gates are green
- **Verify**: `pest` green, `npm run lint` clean, `npm run typecheck` clean
- **Files**: `tests/Feature/*.php`, `tests/Unit/*.php`, `tests/Compiler/*.php`

### Sub-tasks:
- [ ] Write feature tests for auth flow
- [ ] Write feature tests for project CRUD
- [ ] Write feature tests for source creation
- [ ] Write compiler unit tests (SQL parsing, type mapping, code generation)
- [ ] Write determinism test (same input → same output)
- [ ] Configure Pest for parallel testing
- [ ] Set up ESLint for React/TS
- [ ] Set up TypeScript strict mode
