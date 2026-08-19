# SYSTEMS.md — How Valoric Works Together

> The shared mental model. Read this to understand how the pieces connect before
> changing any of them. Frontend, backend, AI, and data — one map.

---

## 1. Two Request Loops

Valoric has **two distinct generation loops**. They share the Editor surface but route
through completely different backends.

### Loop A — AI Generation (Cerebras, non-deterministic)
```
Editor (prompt) → POST /api/generate → GenerationController
  → CerebrasService.stream() → Cerebras API (SSE)
  → tokens streamed back → React appends to code viewer
  → Generation record persisted (prompt, tokens, status)
```
- **Latency:** sub-second tokens (Cerebras accelerator)
- **Variance:** AI output varies per run — not guaranteed identical
- **Use case:** "Generate a User model," free-form scaffolding

### Loop B — Deterministic Compilation (pipelines, zero AI variance)
```
Project → Source (SQL/Prisma/JSON Schema) → POST /projects/{id}/builds → BuildController
  → Compiler::compile() → resolves pipeline by source type
  → Pipeline::execute() → deterministic string transform
  → Build record persisted (code map, filename, stats)
  → redirect to Builds/Show
```
- **Latency:** milliseconds (pure PHP regex/string ops)
- **Variance:** zero — same input always yields same output
- **Use case:** SQL DDL → Laravel migration, Prisma → migration, JSON Schema → Form Request

**Key insight:** Deterministic where it counts (schemas), AI where it amplifies (boilerplate).
The Compiler registry decides which loop a source type enters — see §3.

---

## 2. Frontend — Component Tree

```
app.blade.php            ← shell: loads Inter + JetBrains Mono, mounts Inertia
 └─ app.tsx              ← Inertia resolver (lazy-loads Pages/**/*.tsx)
     └─ Pages/
         ├─ Home/        ← public marketing (hero, how-it-works, pricing, CTA)
         ├─ Editor/       ← core demo: prompt panel + streaming code viewer
         ├─ Dashboard/    ← post-login: stats, data health, recent projects
         ├─ Projects/     ← CRUD: Index, Create, Edit, Show
         ├─ Sources/      ← Show (source + its builds)
         ├─ Builds/       ← Show (build output viewer)
         ├─ Marketplace/  ← Index (browse pipelines/products)
         └─ Settings/     ← Index (profile)

Shared shell: AppLayout (sidebar nav + topbar + user badge)
Shared UI:    EmptyState, ProjectCard, UI/{CopyButton,StatusBadge,...}
```

**State model:** `UI = f(state)`. Pages are dumb — they render props from controllers
and dispatch intents (form POSTs, fetch SSE). No global store; Inertia page props
are the single source of truth per navigation.

**Styling:** Tailwind 4 with a design-token layer in `resources/css/app.css`
(`--color-*`, `--font-*`, `--radius-*`, `--shadow-*`). Light theme only.
Components use utility classes; `.card`, `.btn-primary`, `.input-field` are the
shared primitives.

---

## 3. Backend — Service Layer

### Compiler (deterministic pipeline registry)
`app/Services/Compiler/Compiler.php`
- Singleton registered in `AppServiceProvider` with 3 pipelines:
  - `SqlToMigrationPipeline`     (sql-ddl → migration)
  - `PrismaToMigrationPipeline`  (prisma → migration)
  - `JsonSchemaToFormRequestPipeline` (json-schema → form request)
- `resolvePipelineName()` maps source type → pipeline. Adding a new source type
  means: pipeline class + register here + add enum case.

### CerebrasService (AI streaming)
`app/Services/CerebrasService.php`
- OpenAI-compatible streaming client. `stream($prompt, $onToken, $onComplete, $onError)`.
- Mock fallback when no API key — keeps the demo working offline.
- Singleton; injected into GenerationController.

### Controllers (SRP, one noun each)
```
HomeController        → public stats for landing
DashboardController   → projects + stats + data health
ProjectController     → project CRUD (auth, policy-authorized)
SourceController      → add/show/delete sources
BuildController       → trigger compilation, show build
GenerationController  → SSE stream (api.php, throttle)
MarketplaceController → list products/pipelines
GitHubController      → OAuth redirect/callback
DemoLoginController   → dev login (no GitHub needed)
```

---

## 4. Data Model (11 tables)

```
users ──< projects ──< sources ──< builds
 │           │            └──< generations
 │           └──< (via organization_id)
 └──< organization_user >── organizations
 └──< purchases >── products <── pipelines
 └──< licenses
```

- **projects** belong to a user (and optionally an organization)
- **sources** carry `type` enum (sql-ddl, prisma, json-schema, openapi, graphql, text-prompt) + raw `content`
- **builds** hold the deterministic output: `code` (filename→content map), `format`, `stats`
- **generations** hold the AI output: `prompt`, `tokens_used`, `status`
- **pipelines / products / purchases / licenses** = marketplace monetization (Phase 2)

---

## 5. Routes (public vs auth)

```
Public:            / , /editor, /marketplace, /login, /demo/login, /auth/github/*
Authenticated:     /dashboard, /settings, /editor/{project},
                   /projects* (CRUD), /projects/{id}/sources*, /projects/{id}/builds*
API (throttled):   POST /api/generate  (SSE)
```

Auth gate: Laravel `auth` middleware. `ProjectPolicy` authorizes view/update/delete.
Demo login bypasses GitHub OAuth for local testing.

---

## 6. What's Real vs. Aspirational

| Built & verified (today) | Aspirational (SPEC Phase 2–6) |
|---------------------------|-------------------------------|
| Full data model + migrations | Stripe billing / checkout |
| All 11-table schema + factories + seeder | Marketplace purchase flow |
| 3 deterministic pipelines (tested) | License management |
| AI generation via Cerebras (SSE) | Organization/team management |
| Editor with streaming code viewer | OpenAPI / GraphQL pipelines |
| Project + source + build CRUD | Multi-file app generation |
| Light theme + real fonts | Rate limiting per plan |
| Demo login + GitHub OAuth | Deploy to production |
| 15 tests, lint, typecheck, build green | Usage analytics, Sentry |

**The gap:** the demo loops (AI + deterministic) work end-to-end. The monetization
and team layers are modeled in the DB but have no UI or Stripe wiring yet.

---

*Keep this file current when you add a pipeline, page, or service. It's the map.*
