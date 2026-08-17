# Spec: Foundation Change

> Specification delta for the Foundation change.

---

## ADDED Requirements

### Requirement: Laravel Project Skeleton
The project SHALL be a Laravel 11 application with Inertia.js, React 19, and Tailwind CSS v4.

#### Scenario: Project installs cleanly
- **WHEN** a developer runs `composer install && npm install`
- **THEN** all dependencies are installed without errors
- **AND** `php artisan serve` boots the application
- **AND** `npm run dev` boots the Vite dev server

#### Scenario: Application key
- **WHEN** the application is first set up
- **THEN** `php artisan key:generate` produces a valid app key
- **AND** the `.env` file is configured

---

### Requirement: Database Schema
The database SHALL contain tables for users, projects, sources, pipelines, builds, and generations.

#### Scenario: Migrations run
- **WHEN** a developer runs `php artisan migrate`
- **THEN** all tables are created with correct columns and foreign keys
- **AND** no errors occur

#### Scenario: Users table extended
- **WHEN** the users migration runs
- **THEN** it includes `github_id`, `avatar_url`, `plan`, `credits_remaining` columns

---

### Requirement: Authentication
Users SHALL authenticate via GitHub OAuth using Laravel Socialite.

#### Scenario: GitHub signup
- **WHEN** a new user clicks "Sign in with GitHub"
- **THEN** they are redirected to GitHub for authorization
- **AND** on callback, a user account is created
- **AND** they are signed in and redirected to Dashboard

#### Scenario: GitHub login
- **WHEN** an existing user signs in via GitHub
- **THEN** they are authenticated
- **AND** redirected to Dashboard

---

### Requirement: Project CRUD
Authenticated users SHALL be able to create, view, and list their projects.

#### Scenario: Create project
- **WHEN** a user submits a valid project creation form
- **THEN** a Project is created in `draft` status
- **AND** the user is redirected to the project detail page

#### Scenario: View project
- **WHEN** a user visits a project they own
- **THEN** the project page renders with its sources and builds

#### Scenario: Unauthorized access
- **WHEN** a user visits a project they do not own
- **THEN** they receive a 403 response

---

### Requirement: Source Creation
Users SHALL be able to create Sources within a Project.

#### Scenario: Create SQL source
- **WHEN** a user pastes SQL DDL and submits
- **THEN** a Source is created with type `sql-ddl`
- **AND** the content is stored verbatim

---

### Requirement: SQL to Migration Pipeline
The system SHALL compile SQL DDL into Laravel migration files.

#### Scenario: Compile SQL to migrations
- **WHEN** a user with a SQL DDL source clicks "Generate" on the SQL→Migration pipeline
- **THEN** the compiler parses the SQL
- **AND** produces Laravel migration code
- **AND** a Build is created with the migration files
- **AND** the Build is displayed in the UI

#### Scenario: Deterministic compilation
- **WHEN** the same SQL source is compiled twice
- **THEN** both Builds contain byte-identical code

---

### Requirement: Dashboard
The Dashboard SHALL show the user's projects and recent activity.

#### Scenario: Empty state
- **WHEN** a user with no projects visits the Dashboard
- **THEN** an empty state is shown with a "Create Project" CTA

#### Scenario: With projects
- **WHEN** a user with projects visits the Dashboard
- **THEN** their projects are listed with links
