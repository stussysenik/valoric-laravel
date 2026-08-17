# CONTEXT.md — Valoric Domain Model (Laravel Edition)

> Ubiquitous language for the Valoric platform. Every term here has one meaning. If you use a term differently, you're wrong.

---

## Core Concepts

### Project

The top-level unit of work. A user creates a Project to generate a Laravel application or code artifact. A Project owns Sources, Pipelines, Builds, and Generations. Every output traces back to exactly one Project.

**Eloquent model**: `App\Models\Project`

**Attributes**: id, name, description, status, owner_id (user), organization_id (nullable), created_at, updatedAt

**States**: `draft` → `active` → `archived`

**Relationships**:
- `belongsTo User` (owner)
- `belongsTo? Organization`
- `hasMany Source`
- `hasMany Build`
- `hasMany Generation`

### Source

A schema or specification that serves as input. Sources are the "raw material" for generation. A Project has many Sources.

**Eloquent model**: `App\Models\Source`

**Types**: `sql-ddl`, `prisma`, `json-schema`, `openapi`, `graphql`, `text-prompt`

**Attributes**: id, project_id, type (enum), name, content (text), created_at

**Invariants**:
- A Source belongs to exactly one Project.
- Content is immutable after creation (append-only).

### Pipeline (aka "Kernel")

A directed acyclic graph of Nodes that defines a transformation: Input → Process → Output. A Pipeline is a reusable template that can be applied to any compatible Source.

**Eloquent model**: `App\Models\Pipeline`

**Attributes**: id, name, description, category, graph (JSONB: nodes + edges), free (boolean), price_cents, status (enum), created_at, updated_at

**States**: `draft`, `published`, `deprecated`

**Relationships**:
- `hasMany Build`

**Invariants**:
- A Pipeline is shared across all users (published) or private to one Project (draft).
- The graph is always a valid DAG (validated before save).

### Node

A single stage within a Pipeline. Three kinds:

- **Input Node**: Ingests a Source. Validates/normalizes it to IR.
- **Process Node**: Transforms IR. Maps types, optimizes, converts formats.
- **Output Node**: Produces the final artifact (Laravel code).

**Stored as**: JSON within the Pipeline's `graph` column.

**Attributes per node**: id, kind (input/process/output), operation (string config key), config (JSONB)

### Build

A concrete output artifact produced by compiling a Pipeline against a Source. A Build is immutable — once generated, it never changes. Users download Builds.

**Eloquent model**: `App\Models\Build`

**Attributes**: id, project_id, pipeline_id (nullable for AI), source_id (nullable), kind (enum: deterministic/ai), code (JSONB: filename → content), format, filename, stats (JSONB: lines, files, tokens), created_at

**Relationships**:
- `belongsTo Project`
- `belongsTo? Pipeline`
- `belongsTo? Source`
- `belongsTo? Generation` (if AI-generated)

**Invariants**:
- A Build is immutable. Never updated, only created.
- `code` is a map of `{ filepath: content }`.
- Same Pipeline + same Source = same Build code (deterministic).

### Generation (AI)

An AI-powered build. Unlike a deterministic Pipeline compile, a Generation uses an LLM (Cerebras) to produce code from a natural-language prompt + optional Source. Generations are non-deterministic.

**Eloquent model**: `App\Models\Generation`

**Attributes**: id, project_id, prompt (text), model (string), tokens_used (int), status (enum: pending/processing/completed/failed), error_message (nullable), completed_at (nullable), created_at

**Relationships**:
- `belongsTo Project`
- `hasOne Build`

**States**: `pending` → `processing` → `completed` | `failed`

**Invocations**:
- `RunGeneration` job dispatched on create
- Cerebras API called within job
- Build created on success
- Status broadcast via Reverb

---

## Commerce

### Product

Anything sellable in the Store. Three types:

- **Pipeline Product**: A premium Pipeline (kernel) sold as one-time purchase
- **Template Product**: A pre-built Project template (full Laravel app scaffold)
- **Credit Pack**: Bulk generation credits for AI-powered builds

**Eloquent model**: `App\Models\Product`

**Attributes**: id, type (enum), name, description, price_cents, pipeline_id (nullable), credits (nullable for credit-packs), created_at

### Purchase

A transaction where a user acquires a Product. Generates a License.

**Eloquent model**: `App\Models\Purchase`

**Attributes**: id, user_id, product_id, amount_cents, currency, stripe_payment_intent_id, created_at

### License

Grants a user access to a Premium Product. One Purchase → one License.

**Eloquent model**: `App\Models\License`

**Attributes**: id, user_id, product_id, purchase_id, valid_from, valid_until (nullable = perpetual), created_at

**Invariants**:
- A License is valid if `valid_until` is null OR `valid_until > now()`.
- A User cannot hold duplicate active Licenses for the same Product.

---

## User & Access

### User

A person who uses Valoric. Authenticated via Laravel Breeze with GitHub OAuth.

**Eloquent model**: `App\Models\Users` (Laravel default, extended)

**Attributes**: id, name, email, password, github_id, avatar_url, plan (enum: free/pro/team/agency), credits_remaining (int), created_at, updated_at

**Relationships**:
- `hasMany Project`
- `belongsToMany Organization`
- `hasMany Purchase`
- `hasMany License`

### Organization

A team or company. Groups Users and shares Projects. B2B customers are Organizations.

**Eloquent model**: `App\Models\Organization`

**Attributes**: id, name, slug, owner_id, plan, created_at, updated_at

**Relationships**:
- `belongsTo User` (owner)
- `belongsToMany User`
- `hasMany Project`

### Membership (organization_user)

A User's role within an Organization.

**Pivot table**: `organization_user`

**Attributes**: organization_id, user_id, role (enum: owner/admin/member/viewer), created_at

---

## Platform Services

### Compiler

The engine that executes a Pipeline against a Source. Produces a Build. Runs as a Laravel Service, dispatched via queue for long pipelines.

**Location**: `app/Services/Compiler/`

**Key classes**:
- `Compiler.php` — Orchestrator
- `Pipelines/PipelineContract.php` — Interface
- `Nodes/NodeInterface.php` — Node contract
- `IR/Document.php` — Intermediate representation value object

### Generator (AI)

The service that calls Cerebras to produce code from prompts.

**Location**: `app/Services/Generation/`

**Key classes**:
- `Generator.php` — High-level API
- `Cerebras.php` — HTTP client wrapper
- `PromptBuilder.php` — Contextual prompt assembly
- `OutputValidator.php` — Validates LLM output against expected schema

### Exporter

Creates downloadable artifacts from Builds.

**Location**: `app/Services/Build/`

**Key classes**:
- `Exporter.php` — ZIP generation
- `GitHubExporter.php` — GitHub repo push

---

## Relationships (Summary)

```
User ──owns──→ Project ──has──→ Source
  │                │                 │
  │                └──has──→ Pipeline (applied to Source)
  │                              │
  │                              └──produces──→ Build
  │
  ├──belongs to──→ Organization ──owns──→ Project
  │
  ├──makes──→ Purchase ──grants──→ License ──unlocks──→ Product
  │
  └──creates──→ Generation (AI) ──produces──→ Build

Build ──has many→ BuildFile (code entries)
```

---

## Invariants (Mechanical)

1. **A Build is immutable.** Never updated, only created. Enforced at DB level (no `updated_at` on builds).
2. **A Source belongs to exactly one Project.** Foreign key constraint.
3. **A Pipeline graph is a valid DAG.** Validated before save via cycle detection.
4. **A License is valid** if `valid_until` is null OR `valid_until > now()`. Query scope: `License::valid()`.
5. **A Project is either personal (user_id) or organizational (organization_id), never both, never neither.** Model validation rule.
6. **The Compiler is deterministic.** Same Pipeline + same Source = same Build code. Enforced by hash comparison in tests.
7. **Credits are deducted atomically.** Generation dispatch uses `User::lockForUpdate()` and `decrement('credits_remaining')`.
8. **A Generation job is idempotent.** The `RunGeneration` job checks for existing completed Build before processing.

---

## Glossary

| Term | Meaning | Don't confuse with |
|---|---|---|
| Pipeline | A reusable transformation template (DAG of nodes) | CI/CD pipeline, Laravel pipeline class |
| Kernel | Internal name for the compiler engine | OS kernel |
| Build | An immutable output artifact | `npm run build`, CI build |
| Source | Input schema/spec | Source code, git source |
| Generation | AI-powered (non-deterministic) build | Build, Laravel seeder |
| Product | A sellable item in the Store | Project |
| License | Grants access to a Product | Purchase |
| IR | Intermediate Representation | — |
| Node | A single stage within a Pipeline | DOM node |
| Credit | AI generation currency | Stripe credits |

---

## Naming Conventions (Laravel-specific)

| Concept | Model | Controller | Route | View (Inertia) |
|---|---|---|---|---|
| Project | `Project` | `ProjectController` | `projects.show` | `Projects/Show` |
| Source | `Source` | `SourceController` | `sources.store` | `Sources/Create` |
| Build | `Build` | `BuildController` | `builds.show` | `Builds/Show` |
| Generation | `Generation` | `GenerationController` | `generations.store` | `Generations/Show` |
| Pipeline | `Pipeline` | `PipelineController` | `pipelines.index` | `Pipelines/Index` |
| Product | `Product` | `ProductController` | `products.show` | `Products/Show` |
| Organization | `Organization` | `OrganizationController` | `organizations.show` | `Organizations/Show` |
