# OpenSpec Change: API & Integrations

> REST API, GitHub App, CLI tool, and webhook events for external integrations.

---

## What

Expose Valoric's generation capabilities via a REST API, a GitHub App that auto-generates on schema changes, a CLI tool for terminal workflows, and webhook events for third-party integrations.

## Why

Power users don't want to use the web UI for every generation. They want to integrate Valoric into their existing workflows: CI/CD pipelines, GitHub repositories, and terminal commands. The API and integrations make Valoric a platform, not just a web app.

## Scope

### In Scope
- REST API for programmatic generation (token-based auth)
- API endpoints: projects, sources, builds, generations
- API key management (create, revoke, rate limiting)
- GitHub App: auto-generate on schema file push
- Webhook events: generation.completed, build.exported
- CLI tool (`valoric generate <schema>`)
- API documentation (OpenAPI spec)

### Out Scope
- GraphQL API — Phase 5
- Slack/Discord bot — Phase 4
- VS Code extension — Phase 4
- Terraform provider — Phase 5
- SDK packages (Python, Go) — Phase 4

## Success Criteria

- [ ] User can create and manage API keys
- [ ] User can generate code via REST API
- [ ] API is rate-limited per key
- [ ] GitHub App triggers generation on schema push
- [ ] Webhook events fire on generation completion
- [ ] CLI tool can generate from local schema files
- [ ] API documentation is auto-generated and published
- [ ] All tests pass
