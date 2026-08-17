# Tasks: API & Integrations

> Implementation tasks for the API & Integrations change.

---

## Task 1: API Key Management
- **Acceptance**: Users can create and revoke API keys
- **Verify**: Feature test validates key creation, authentication, and revocation
- **Files**: `database/migrations/_create_api_keys_table.php`, `app/Models/ApiKey.php`, `app/Http/Controllers/Api/ApiKeyController.php`

### Sub-tasks:
- [ ] Create `api_keys` migration
- [ ] Create `ApiKey` model with token hashing
- [ ] Create `ApiKeyController` (index, store, destroy)
- [ ] Create API key management UI in Settings
- [ ] Add routes: `GET/POST/DELETE /settings/api-keys`

---

## Task 2: API Authentication Middleware
- **Acceptance**: API requests authenticate via Bearer token
- **Verify**: Test validates token resolution and 401 on invalid
- **Files**: `app/Http/Middleware/AuthenticateApiToken.php`

### Sub-tasks:
- [ ] Create middleware that resolves user from `Authorization: Bearer` header
- [ ] Return 401 for missing/invalid tokens
- [ ] Record `last_used_at` on successful auth
- [ ] Apply middleware to API routes

---

## Task 3: REST API Endpoints
- **Acceptance**: Core endpoints work and return JSON
- **Verify**: Feature tests validate each endpoint
- **Files**: `app/Http/Controllers/Api/*.php`, `app/Http/Resources/Api/*.php`, `routes/api.php`

### Sub-tasks:
- [ ] Create API controllers (ProjectController, SourceController, GenerationController, BuildController)
- [ ] Create API Resources for each model
- [ ] Define routes in `routes/api.php` with `/api/v1` prefix
- [ ] Add pagination to list endpoints
- [ ] Write feature tests for each endpoint

---

## Task 4: Rate Limiting
- **Acceptance**: API requests are rate-limited per key
- **Verify**: Test validates 429 response when limit exceeded
- **Files**: `app/Providers/AppServiceProvider.php`

### Sub-tasks:
- [ ] Configure rate limiter (100 req/min per user)
- [ ] Add rate limit headers to API responses
- [ ] Return 429 with `Retry-After` header when exceeded
- [ ] Write test for rate limit behavior

---

## Task 5: GitHub App
- **Acceptance**: GitHub push triggers generation
- **Verify**: Test simulates GitHub webhook and validates generation triggered
- **Files**: `app/Http/Controllers/Webhook/GitHubController.php`, `app/Services/Integration/GitHubAppService.php`

### Sub-tasks:
- [ ] Configure GitHub App credentials in `config/services.php`
- [ ] Create GitHub webhook controller
- [ ] Parse push events for `.valoric/` schema changes
- [ ] Link GitHub repos to Valoric projects
- [ ] Post generation results as commit comments
- [ ] Create `github_installations` table
- [ ] Write tests with mocked GitHub payloads

---

## Task 6: Webhook System
- **Acceptance**: Webhooks fire on configured events with verifiable signatures
- **Verify**: Test validates webhook dispatch and signature verification
- **Files**: `database/migrations/_create_webhooks_table.php`, `app/Services/Integration/WebhookService.php`, `app/Jobs/DispatchWebhook.php`

### Sub-tasks:
- [ ] Create `webhooks` and `webhook_deliveries` migrations
- [ ] Create `Webhook` model
- [ ] Create `WebhookService` with dispatch and signature methods
- [ ] Create `DispatchWebhook` queue job (with retry)
- [ ] Wire webhooks into generation completion flow
- [ ] Create webhook management UI in Settings
- [ ] Write tests for signature verification

---

## Task 7: API Documentation
- **Acceptance**: Interactive API docs available at `/api/docs`
- **Verify**: Docs render and match actual endpoints
- **Files**: `config/scramble.php` or similar

### Sub-tasks:
- [ ] Install Scramble or Scribe for OpenAPI generation
- [ ] Configure doc generation from API routes
- [ ] Add endpoint descriptions via controller docblocks
- [ ] Serve docs at `/api/docs`

---

## Task 8: CLI Tool (Stub)
- **Acceptance**: CLI package exists with basic auth and generate commands
- **Verify**: CLI can authenticate and trigger generation
- **Files**: `packages/cli/` (separate package)

### Sub-tasks:
- [ ] Scaffold `@valoric/cli` Node.js package
- [ ] Implement `valoric login` (store API token locally)
- [ ] Implement `valoric generate` (upload schema, trigger generation)
- [ ] Implement `valoric download` (download latest build)
- [ ] Publish to npm registry
