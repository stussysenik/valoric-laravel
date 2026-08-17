# Valoric Laravel — Main Specification

> The accumulated specification for Valoric Laravel Edition. Active changes extend this document.

---

## ADDED Requirements

### Requirement: Project Management
A User SHALL be able to create, view, edit, and archive Projects. Each Project owns Sources, Builds, and Generations.

#### Scenario: User creates a project
- **WHEN** a user submits a valid project creation form
- **THEN** a Project is created in `draft` status
- **AND** the user is redirected to the project page

#### Scenario: User archives a project
- **WHEN** a user clicks "Archive" on an active project
- **THEN** the project status changes to `archived`
- **AND** the project is hidden from the default project list

---

### Requirement: Deterministic Compilation
A User SHALL be able to compile a Source through a Pipeline to produce a Build. The compilation SHALL be deterministic: the same Source + same Pipeline = same Build code.

#### Scenario: SQL to Migration
- **WHEN** a user pastes SQL DDL into a Source and selects "SQL → Laravel Migrations"
- **THEN** the compiler produces Laravel migration files
- **AND** the Build is stored immutably
- **AND** the Build code is byte-identical on re-compilation

#### Scenario: Invalid Source
- **WHEN** a user submits a Source that fails pipeline validation
- **THEN** the compilation is refused
- **AND** the refusal names the validation rule that failed

---

### Requirement: AI Generation
A User SHALL be able to generate Laravel code from a natural-language prompt via Cerebras inference. The generation SHALL consume credits and produce a Build.

#### Scenario: Successful generation
- **WHEN** a user submits a prompt with sufficient credits
- **THEN** a Generation is created in `pending` status
- **AND** credits are deducted atomically
- **AND** the generation is dispatched to the queue
- **AND** on completion, a Build is created
- **AND** the user is notified via Reverb

#### Scenario: Insufficient credits
- **WHEN** a user submits a prompt without sufficient credits
- **THEN** the generation is refused
- **AND** the refusal names the credit shortfall and remedy

#### Scenario: LLM validation failure
- **WHEN** the LLM output fails schema validation after 3 retries
- **THEN** the Generation is marked `failed`
- **AND** credits are refunded
- **AND** the user sees the error

---

### Requirement: Build Export
A User SHALL be able to download a Build as a ZIP file containing a runnable Laravel project.

#### Scenario: ZIP download
- **WHEN** a user clicks "Download" on a completed Build
- **THEN** a ZIP file is generated containing all code files
- **AND** the ZIP includes `composer.json`, `.env.example`, and `README.md`
- **AND** the ZIP is served as a browser download

#### Scenario: GitHub export
- **WHEN** a user selects "Push to GitHub" on a Build
- **THEN** the Build is pushed to the specified repository
- **AND** the user sees a link to the repository

---

### Requirement: Credit System
A User SHALL have a credit balance. AI Generations consume credits. Purchases add credits.

#### Scenario: Credit deduction
- **WHEN** a generation completes successfully
- **THEN** the user's `credits_remaining` is decremented by the generation cost

#### Scenario: Credit purchase
- **WHEN** a user purchases a credit pack via Stripe
- **THEN** the user's `credits_remaining` is incremented by the pack amount

#### Scenario: Credit refund
- **WHEN** a generation fails
- **THEN** the deducted credits are refunded atomically

#### Scenario: Concurrent safety
- **WHEN** two generations are dispatched simultaneously for the same user
- **THEN** only one succeeds if the user has credits for exactly one

---

### Requirement: Authentication
A User SHALL authenticate via GitHub OAuth. Sessions are managed by Laravel Breeze.

#### Scenario: GitHub signup
- **WHEN** a new user clicks "Sign in with GitHub"
- **THEN** they are redirected to GitHub
- **AND** on callback, an account is created
- **AND** they are redirected to the Dashboard

#### Scenario: Returning user
- **WHEN** a returning user signs in
- **THEN** they are authenticated
- **AND** redirected to the Dashboard

---

### Requirement: Real-time Progress
Generation status updates SHALL be delivered to the user in real-time via WebSockets.

#### Scenario: Live status update
- **WHEN** a generation's status changes
- **THEN** the update appears on the generation detail page without refresh

#### Scenario: Auto-redirect on completion
- **WHEN** a generation completes
- **THEN** the user is redirected to the Build detail page

---

### Requirement: Store & Marketplace
Users SHALL be able to browse and purchase premium Pipelines and Templates.

#### Scenario: Browse products
- **WHEN** a user visits the Store
- **THEN** all published products are displayed with filtering by type

#### Scenario: Purchase product
- **WHEN** a user purchases a product via Stripe Checkout
- **THEN** a License is created granting access

#### Scenario: Premium pipeline gating
- **WHEN** a user without a License attempts to use a premium Pipeline
- **THEN** execution is refused with a purchase prompt

#### Scenario: Free pipeline access
- **WHEN** a user selects a free Pipeline
- **THEN** it executes without any license check

---

### Requirement: Team & Organization
Users SHALL be able to create Organizations, invite members, and share Projects.

#### Scenario: Create organization
- **WHEN** a user creates an Organization
- **THEN** they are set as the owner
- **AND** a URL-friendly slug is generated

#### Scenario: Role-based access
- **WHEN** a user has role `viewer` in an Organization
- **THEN** they can view projects but not create or edit

#### Scenario: Organization projects
- **WHEN** a user creates a project within an Organization
- **THEN** all organization members can access it per their role

---

### Requirement: REST API
The system SHALL expose a REST API for programmatic generation.

#### Scenario: API authentication
- **WHEN** an API request includes a valid Bearer token
- **THEN** the request is authenticated

#### Scenario: Create generation via API
- **WHEN** `POST /api/v1/projects/{id}/generations` is called
- **THEN** a generation is created and queued

#### Scenario: Rate limiting
- **WHEN** an API key exceeds 100 requests per minute
- **THEN** a 429 response is returned

---

### Requirement: GitHub App
A GitHub App SHALL trigger generation when schema files are pushed.

#### Scenario: Schema push triggers generation
- **WHEN** a commit modifies `.valoric/schema.prisma` in an installed repo
- **THEN** a generation is triggered with the schema content

#### Scenario: Result posted back
- **WHEN** a GitHub-triggered generation completes
- **THEN** a comment is posted on the commit with results

---

### Requirement: Webhook Events
The system SHALL send webhook events to user-configured URLs.

#### Scenario: Webhook delivery
- **WHEN** a generation completes
- **THEN** a `generation.completed` event is POSTed to configured webhook URLs
- **AND** the request includes an HMAC-SHA256 signature

#### Scenario: Signature verification
- **WHEN** a webhook receiver validates the signature
- **THEN** it confirms the payload authenticity
