# OpenSpec — Valoric v1.0 Implementation Specs

> Structured capability specs for each implemented feature.
> Each spec defines: capability, requirements, scenarios, acceptance criteria.

---

## Capability: AI Generation Streaming

### REQ-GEN-01: SSE Generation Endpoint
**Type:** Functional
**Priority:** P0 — Product blocker

**Requirements:**
- `POST /api/generate` accepts JSON `{prompt, model?, project_id?}` and returns `text/event-stream`
- Stream sends `data: {content: "..."}` events for each token
- Stream sends `data: {status: "completed", length: N}` on completion
- Stream sends `data: {error: "..."}` on failure
- Works with or without authentication (public demo mode)
- Authenticated users can attach generation to a project via `project_id`
- Rate limited: 30 req/min public, 60 req/min authenticated
- Prompt validated: required, min 3 chars, max 10000 chars

**Scenarios:**
1. Anonymous user submits prompt → receives streaming PHP code → stream completes
2. Authenticated user submits prompt with `project_id` → generation logged to `generations` table
3. Empty prompt rejected → 422 validation error
4. Cerebras API unreachable → mock fallback streams realistic Laravel code
5. User aborts mid-stream → `AbortController` stops generation cleanly

**Acceptance:**
- [x] Route registered at `POST /api/generate`
- [x] SSE stream starts within 200ms
- [x] Tokens stream in real-time (~125 tok/s in mock mode)
- [x] Validation rejects empty/short prompts
- [x] Abort works without hanging server process

---

## Capability: Light Theme System

### REQ-THEME-01: Full Light Color Palette
**Type:** Design
**Priority:** P0 — User request

**Requirements:**
- All pages use light color scheme (white `#ffffff` background)
- Semantic color tokens: `bg`, `surface`, `border`, `text`, `accent`, `success`, `warning`, `error`
- Subtle variations: `*-hover`, `*-subtle`, `*-active`, `*-strong`, `*-surface`
- No hardcoded dark colors (`#0a0a0f`, `#0d0d14`) in any component
- Focus rings visible on all interactive elements
- Scrollbar styling matches light theme
- Code blocks use light background with dark text (not inverted)

**Scenarios:**
1. Navigate any page → background is white, text is dark gray
2. Hover over cards/buttons → subtle gray highlight appears
3. View code in builds/sources → light background, readable dark text
4. Focus on input field → indigo ring appears
5. Error state → red text on red-tinted background

**Acceptance:**
- [x] `app.css` defines full light `@theme` with semantic tokens
- [x] All 14 page components reference only theme tokens
- [x] No `bg-[#0d0d14]` or dark hex values remain
- [x] Code viewers use `bg-surface text-text` (light on light)

---

## Capability: Compiler Pipeline Expansion

### REQ-COMP-01: Multi-Source Compilation
**Type:** Functional
**Priority:** P0 — Core product

**Requirements:**
- Compiler supports `sql-ddl`, `prisma`, and `json-schema` source types
- `sql-ddl` → Laravel migration files (existing, verified)
- `prisma` → Laravel migration files (new)
- `json-schema` → Laravel Form Request class (new)
- `openapi` gracefully reports "pipeline not yet implemented"
- Compiler auto-selects pipeline based on source type
- All pipelines produce `BuildResult` with `code`, `format`, `filename`, `stats`

**Scenarios:**
1. Source type `sql-ddl` → `SqlToMigrationPipeline` runs → migration files generated
2. Source type `prisma` → `PrismaToMigrationPipeline` runs → migrations from model defs
3. Source type `json-schema` → `JsonSchemaToFormRequestPipeline` runs → Form Request with rules
4. Source type `openapi` → `InvalidArgumentException` with clear message
5. Unknown source type → clear error, no crash

**Acceptance:**
- [x] 3 pipelines registered in `AppServiceProvider`
- [x] `Compiler::resolvePipelineName()` maps all source types
- [x] `Compiler::hasPipelineFor()` returns bool for UI gating
- [x] Prisma parser handles: `model` blocks, field types, `@id`, `@default`, `@updatedAt`
- [x] JSON Schema parser handles: `title`, `properties`, `required`, type/format mapping
- [x] Generated code passes `php -l` syntax check

---

## Capability: Data Validation & Integrity

### REQ-DATA-01: Source Content Validation
**Type:** Data Integrity
**Priority:** P0 — User request

**Requirements:**
- `StoreSourceRequest` validates content based on `type` field
- `sql-ddl`: must contain `CREATE TABLE` statement
- `prisma`: must contain `model X {` definition
- `json-schema`: must be valid JSON, must be an object
- Validation errors returned to user in the form
- Minimum content length: 10 chars. Maximum: 50000 chars.

**Scenarios:**
1. Submit SQL without `CREATE TABLE` → form error: "SQL DDL must contain..."
2. Submit Prisma without `model` → form error: "Prisma schema must contain..."
3. Submit invalid JSON → form error: "Invalid JSON: [parse error]"
4. Submit valid content → source created successfully
5. Submit 9 chars → validation fails (min length)
6. Submit 50001 chars → validation fails (max length)

**Acceptance:**
- [x] `StoreSourceRequest::withValidator()` adds type-specific rules
- [x] Errors attach to `content` field for display
- [x] Base rules: required, string, min:10, max:50000

### REQ-DATA-02: Build Output Validation
**Type:** Data Integrity
**Priority:** P1

**Requirements:**
- `DataValidationService::validateBuildPhp()` runs `php -l` on each build file
- Builds flagged as valid/invalid in health stats
- Orphaned sources (no builds) counted per user
- Success rate calculated: `(total_sources - orphaned) / total_sources * 100`

**Scenarios:**
1. All builds have valid PHP → `success_rate: 100`
2. Some sources never compiled → `orphaned_sources: N` shown
3. Build with syntax error → `valid_builds` count excludes it
4. User has no projects → all stats return 0 or empty

**Acceptance:**
- [x] `validateBuildPhp()` uses `php -l` via `exec()`
- [x] Temp files cleaned up after check
- [x] Health stats returned in DashboardController response

### REQ-DATA-03: Dashboard Health Display
**Type:** UI
**Priority:** P1

**Requirements:**
- Dashboard shows "Data Health" card when user has projects
- Displays: valid builds count, total generations, success rate percentage
- Uses green for good stats, neutral for zero

**Acceptance:**
- [x] Health section renders on Dashboard
- [x] Stats populated from `DataValidationService::getHealthStats()`

---

## Capability: Settings Page

### REQ-SET-01: User Settings UI
**Type:** Functional
**Priority:** P2 — Completeness

**Requirements:**
- `/settings` route accessible to authenticated users
- Shows profile section: avatar, name, email
- Shows plan section: current plan, credits remaining, status
- Shows security section: auth method, session info
- Shows notifications section: toggle preferences
- Links to marketplace for plan upgrades

**Scenarios:**
1. Visit `/settings` → all sections render with user data
2. Click "Upgrade plan" → redirects to marketplace
3. Toggle notification → checkbox state changes
4. Unauthenticated user → redirected to login

**Acceptance:**
- [x] Route registered: `GET /settings`
- [x] Page renders inside `AppLayout`
- [x] User data from `auth` prop displayed

---

## Capability: Seed Data Quality

### REQ-SEED-01: Realistic Demo Data
**Type:** Data
**Priority:** P1

**Requirements:**
- Demo user seeded with plan `pro`, credits `847`
- At least 2 projects with sources and builds
- Sources include all 3 compilable types (SQL, Prisma, JSON Schema)
- Marketplace has 7+ products across all categories
- All pipelines seeded (free + paid)
- Factories generate varied, realistic content

**Acceptance:**
- [x] `demo@valoric.dev` login works
- [x] Projects page shows seeded projects immediately
- [x] Sources page shows compilable content
- [x] Marketplace shows products grouped by type

---

## Verification Matrix

| Capability | Build | Seed | Route | Test |
|------------|-------|------|-------|------|
| AI Generation | ✓ | — | ✓ | Manual SSE |
| Light Theme | ✓ | — | — | Visual |
| Compiler (3 pipelines) | ✓ | ✓ | ✓ | Compile test |
| Source Validation | ✓ | — | — | Form submit |
| Build Validation | ✓ | — | — | php -l |
| Settings Page | ✓ | — | ✓ | Navigate |
| Seed Data | — | ✓ | — | Demo login |

---

*Specs version 1.0 — Generated 2026-08-18*
