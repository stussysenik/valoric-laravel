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
- **AND** the ZIP is served as a download

---

### Requirement: Credit System
A User SHALL have a credit balance. AI Generations consume credits. Purchases add credits.

#### Scenario: Credit deduction
- **WHEN** a generation completes successfully
- **THEN** the user's `credits_remaining` is decremented by the generation cost

#### Scenario: Credit purchase
- **WHEN** a user purchases a credit pack via Stripe
- **THEN** the user's `credits_remaining` is incremented by the pack amount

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
