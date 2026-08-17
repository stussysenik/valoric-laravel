# Spec: API & Integrations

> Specification delta for the API & Integrations change.

---

## ADDED Requirements

### Requirement: API Authentication
The REST API SHALL use token-based authentication with API keys.

#### Scenario: API key creation
- **WHEN** a user creates an API key in Settings
- **THEN** a unique token is generated (prefixed `val_`)
- **AND** the token is shown once (not stored in plaintext)
- **AND** the user can name the key for identification

#### Scenario: Token authentication
- **WHEN** an API request includes `Authorization: Bearer val_xxx`
- **THEN** the system resolves the user from the token
- **AND** the request is attributed to that user

#### Scenario: Invalid token
- **WHEN** an API request includes an invalid or revoked token
- **THEN** a 401 response is returned

#### Scenario: Token revocation
- **WHEN** a user revokes an API key
- **THEN** all requests with that token are rejected
- **AND** the token cannot be reactivated

---

### Requirement: REST API Endpoints
The API SHALL expose endpoints for core resources.

#### Scenario: List projects
- **WHEN** `GET /api/v1/projects` is called with a valid token
- **THEN** the user's projects are returned as JSON
- **AND** results are paginated (20 per page)

#### Scenario: Create generation
- **WHEN** `POST /api/v1/projects/{id}/generations` is called with a prompt
- **THEN** a generation is created and queued
- **AND** the response includes the generation ID and status URL

#### Scenario: Get generation status
- **WHEN** `GET /api/v1/generations/{id}` is called
- **THEN** the generation status, tokens used, and build URL are returned

#### Scenario: Download build
- **WHEN** `GET /api/v1/builds/{id}/download` is called
- **THEN** a ZIP download URL is returned (pre-signed URL)

---

### Requirement: Rate Limiting
API requests SHALL be rate-limited per API key.

#### Scenario: Rate limit headers
- **WHEN** any API endpoint is called
- **THEN** response headers include `X-RateLimit-Limit` and `X-RateLimit-Remaining`

#### Scenario: Rate limit exceeded
- **WHEN** a key exceeds 100 requests per minute
- **THEN** a 429 response is returned
- **AND** `Retry-After` header indicates when to retry

---

### Requirement: GitHub App
A GitHub App SHALL trigger generation when schema files are pushed.

#### Scenario: App installation
- **WHEN** a user installs the Valoric GitHub App on a repository
- **THEN** the installation is recorded with repository metadata

#### Scenario: Schema push triggers generation
- **WHEN** a commit modifies `.valoric/schema.prisma` in an installed repo
- **THEN** the GitHub App receives the push event
- **AND** a generation is triggered with the schema content
- **AND** results are posted as a commit comment or PR comment

#### Scenario: Generation result posted back
- **WHEN** a GitHub-triggered generation completes
- **THEN** a comment is posted on the commit/PR with:
  - Generation summary
  - Link to view in Valoric
  - Link to download the Build

---

### Requirement: Webhook Events
The system SHALL send webhook events to user-configured URLs.

#### Scenario: Webhook configuration
- **WHEN** a user adds a webhook URL in Settings → Integrations
- **THEN** events are POSTed to that URL with a signature header

#### Scenario: Generation completed event
- **WHEN** a generation completes
- **THEN** a `generation.completed` event is sent to all configured webhooks
- **AND** the payload includes generation ID, status, tokens used, build URL

#### Scenario: Webhook signature verification
- **WHEN** a webhook is sent
- **THEN** it includes `X-Valoric-Signature` (HMAC-SHA256 of payload + secret)
- **AND** the receiver can verify the signature

#### Scenario: Webhook retry
- **WHEN** a webhook delivery fails (non-2xx response)
- **THEN** the system retries up to 3 times with exponential backoff

---

### Requirement: CLI Tool
A CLI tool SHALL allow terminal-based generation.

#### Scenario: CLI authentication
- **WHEN** a user runs `valoric login`
- **THEN** they are prompted for their API token
- **AND** the token is stored locally

#### Scenario: CLI generation
- **WHEN** a user runs `valoric generate schema.prisma --pipeline prisma-to-model`
- **THEN** the schema is uploaded to Valoric
- **AND** generation is triggered
- **AND** results are downloaded to the current directory

#### Scenario: CLI watch mode
- **WHEN** a user runs `valoric watch`
- **THEN** the CLI monitors the current directory for schema changes
- **AND** triggers generation automatically on change

---

### Requirement: API Documentation
The API SHALL be documented with an OpenAPI specification.

#### Scenario: OpenAPI spec
- **WHEN** a user visits `/api/docs`
- **THEN** they see interactive API documentation (Swagger UI or Scalar)

#### Scenario: Spec accuracy
- **WHEN** the API changes
- **THEN** the OpenAPI spec is updated to match
