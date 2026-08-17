# SPEC.md — Valoric Laravel Edition

> Product specification for Valoric: the application generation platform, built pure Laravel + Inertia.js + Cerebras inference.
> Status: `v1.0-draft` | Stack: Laravel 11 + Inertia.js + React + Cerebras | Updated: 2026-08-17

---

## 1. Vision

Valoric is the **application generation platform**. Developers describe what they want — via schema, spec, or natural language — and Valoric produces production-ready Laravel applications. Not snippets. Not boilerplate. Complete, runnable Laravel + Inertia.js codebases.

**The pitch**: "Describe your app. Get a full-stack Laravel codebase in seconds."

**The reality**: Valoric transforms structured input (SQL DDL, Prisma schemas, JSON Schema, OpenAPI specs) into deployable Laravel application code through deterministic compiler pipelines. For unstructured input (natural language), Valoric uses Cerebras inference to produce the same result.

**The levelsio approach**: Ship fast. One developer. One codebase. No microservices. No over-engineering. Laravel is the platform — its conventions ARE the product.

---

## 2. Tech Stack

| Layer | Technology | Version | Why |
|---|---|---|---|
| Backend | Laravel | 11.x | The platform. Queues, Eloquent, migrations, auth — all built-in. |
| Frontend | Inertia.js + React | 2.x + 19.x | SPA feel without API boilerplate. Server-side routing. |
| UI Components | Tailwind CSS + shadcn/ui | 4.x | Utility-first. Token-mapped. No custom CSS. |
| Database | PostgreSQL | 16.x | Laravel's first-class. JSONB for IR storage. |
| Queue | Laravel Horizon + Redis | — | Generation jobs are queue work. |
| AI Inference | Cerebras | — | Primary LLM provider. Fast inference. |
| AI Fallback | OpenAI | — | Fallback when Cerebras unavailable. |
| Storage | Laravel Storage (S3/local) | — | Build artifacts, exports. |
| Auth | Laravel Breeze / Jetstream | — | Session-based. GitHub OAuth. |
| Testing | Pest PHP | — | Modern PHP testing. |
| Real-time | Laravel Reverb | — | Broadcast generation progress. |

---

## 3. Architecture

### 3.1 The Laravel Way

Valoric follows Laravel conventions obsessively. No custom framework code. No reinventing what Laravel already solves.

```
app/
├── Http/
│   ├── Controllers/        # Inertia controllers (thin)
│   ├── Middleware/         # Standard Laravel middleware
│   └── Requests/           # Form requests (validation)
├── Models/                 # Eloquent models
├── Services/               # Business logic (SRP)
│   ├── Compiler/           # Deterministic pipeline engine
│   │   ├── Pipelines/      # Individual pipeline implementations
│   │   ├── Nodes/          # Pipeline node types
│   │   └── IR/             # Intermediate representation
│   ├── Generation/         # AI generation service
│   │   ├── Cerebras.php    # Cerebras client
│   │   ├── PromptBuilder.php
│   │   └── Validator.php   # Output validation
│   ├── Build/              # Build artifact management
│   │   ├── Exporter.php    # ZIP export
│   │   └── GitHub.php      # GitHub push
│   └── Billing/            # Credit system
├── Jobs/                   # Queue jobs
│   ├── CompilePipeline.php
│   └── RunGeneration.php
├── Events/                 # Laravel events
├── Listeners/              # Event listeners
└── Providers/              # Service providers

database/
├── migrations/             # Schema definitions
└── seeders/                # Default pipelines, admin user

resources/
├── js/                     # Inertia.js frontend (React)
│   ├── Pages/              # Inertia pages (1:1 with routes)
│   ├── Components/         # Reusable components
│   ├── Layouts/            # App layouts
│   ├── Hooks/              # Custom React hooks
│   └── Lib/                # Frontend utilities
├── css/                    # Tailwind entry
└── views/                  # Blade templates (minimal — app.blade.php only)

routes/
├── web.php                 # Inertia routes
└── api.php                 # API routes (webhooks, external)

tests/
├── Feature/                # HTTP tests (Pest)
├── Unit/                   # Service tests
└── Compiler/               # Pipeline tests
```

### 3.2 Request Lifecycle

```
Browser → Laravel Router → Controller → Service → Response
                                    ↓
                              Queue Job (for generations)
                                    ↓
                              Cerebras API
                                    ↓
                              Build Artifact
                                    ↓
                              Inertia Response (with progress via Reverb)
```

### 3.3 The Inertia.js Pattern

Every page is a React component in `resources/js/Pages/`. Controllers return `Inertia::render()` with props. No API layer. No separate frontend repo.

```php
// Controller
return Inertia::render('Projects/Show', [
    'project' => ProjectResource::make($project),
    'builds' => BuildResource::collection($project->builds),
]);
```

---

## 4. Core Product Features

### 4.1 Compiler Engine (P0)

Deterministic generation core. Takes a Source + Pipeline → produces a Build.

**Pipeline structure**:

1. **Input Stage**: Parse and validate the Source. Normalize to internal IR.
2. **Process Stage**: Transform IR through type mapping, optimization, format conversion.
3. **Output Stage**: Emit Laravel code (models, migrations, controllers, Inertia pages).

**Initial pipelines (Laravel-focused)**:

| # | Pipeline | Input | Output |
|---|---|---|---|
| 1 | SQL → Laravel Migrations | SQL DDL | Migration files |
| 2 | Prisma → Eloquent Models | Prisma schema | Eloquent models + migrations |
| 3 | JSON Schema → Validation | JSON Schema | Form Request classes |
| 4 | OpenAPI → Controllers | OpenAPI spec | API controllers + routes |
| 5 | SQL → Inertia CRUD | SQL DDL | Full CRUD (model + controller + pages) |
| 6 | JSON Schema → Inertia Forms | JSON Schema | React form components |
| 7 | Prisma → Inertia CRUD | Prisma schema | Full CRUD stack |
| 8 | SQL → API Resources | SQL DDL | API resources + controllers |

**Pipeline execution**: Each pipeline is a class implementing `PipelineContract`. Nodes are invocable classes. The compiler resolves the DAG and executes stages.

### 4.2 AI Generation (P0)

Cerebras-powered generation for unstructured input.

**Flow**:

1. User enters natural-language prompt
2. System enriches prompt with context (target conventions, project history)
3. Cerebras generates structured output (JSON)
4. Output is validated against expected schema
5. If validation fails, retry with error feedback (up to 3 attempts)
6. On success, output is formatted as a Build

**Cerebras integration**:

```php
// app/Services/Generation/Cerebras.php
class Cerebras
{
    public function generate(string $prompt, array $context = []): GenerationResult
    {
        $response = Http::withToken(config('services.cerebras.token'))
            ->post('https://api.cerebras.ai/v1/chat/completions', [
                'model' => 'llama3.1-70b',
                'messages' => $this->buildMessages($prompt, $context),
                'response_format' => ['type' => 'json_object'],
                'max_tokens' => 16000,
            ]);

        return GenerationResult::fromResponse($response);
    }
}
```

**Constraints**:
- Output must be syntactically valid PHP/JS
- Output must pass linting (Pest + ESLint)
- Output must include all requested components
- Token budget: 8K input / 16K output

### 4.3 Build Export (P0)

Every generation produces a Build — an immutable, downloadable artifact.

**Export formats**:
- ZIP: Complete Laravel project structure
- GitHub: Create repo or commit to existing repo
- Preview: Render in-browser preview

**Build contents** (for full-stack pipelines):
```
/app
  /Http/Controllers/Generated/
  /Models/Generated/
/database/migrations/
/resources/js/Pages/Generated/
/routes/generated.php
composer.json (merged)
```

### 4.4 Dashboard & Project Management (P0)

The user's control panel.

**Pages**:
- Dashboard (recent projects, usage stats)
- Project list
- Project detail (sources, builds, generations)
- Build detail (download, preview)
- Generation detail (prompt, output, tokens used)
- Settings (API keys, billing)

### 4.5 Store & Marketplace (P1)

Where users discover and acquire premium pipelines and templates.

**Product types**:
- Premium Pipelines: $5–$50 one-time
- Templates: $20–$200 one-time (full Laravel app scaffolds)
- Credit Packs: $10–$100 bulk AI credits

### 4.6 Team & Organization (P1)

B2B features for teams.

- Organizations (create/manage teams)
- Shared Projects
- Role-based access (owner, admin, member, viewer)
- Audit log

### 4.7 API & Integrations (P2)

- REST API for programmatic generation
- GitHub App (auto-generate on schema change)
- CLI tool (`valoric generate <schema>`)
- Webhook events

---

## 5. User Journey

### 5.1 Free Tier (Indie Dev)

1. Lands on homepage → sees demo generation
2. Clicks "Start Building" → GitHub OAuth signup
3. Lands on Dashboard → empty state with "New Project"
4. Creates Project → selects "SQL → Laravel Migrations"
5. Pastes SQL DDL → clicks "Generate"
6. Compiler produces migration files
7. Downloads ZIP or copies code
8. Tries AI generation → gets full-stack output
9. Hits credit limit → upgrade prompt

### 5.2 Pro Tier

1. Pays $29/mo via Stripe
2. Gets 500 AI credits/mo, unlimited deterministic builds
3. Access to premium pipelines
4. Private projects
5. API access

---

## 6. Billing & Monetization

| Tier | Price | AI Credits | Pipelines | Team | API |
|---|---|---|---|---|---|
| Free | $0 | 50/mo | 3 free | — | — |
| Pro | $29/mo | 500/mo | All premium | — | ✓ |
| Team | $49/seat/mo | 2000/seat/mo | All + custom | ✓ | ✓ |
| Agency | Custom | Custom | All + white-label | ✓ | ✓ |

**Credit system**:
- 1 AI generation = 1 credit (base)
- Complex generations (full-stack) = 5 credits
- Credits reset monthly

---

## 7. Database Schema (Core Tables)

```sql
-- Users (Laravel default + extras)
users: id, name, email, password, github_id, avatar_url, 
       plan, credits_remaining, created_at, updated_at

-- Organizations
organizations: id, name, slug, owner_id, plan, created_at, updated_at

-- Memberships
organization_user: organization_id, user_id, role

-- Projects
projects: id, organization_id (nullable), name, description, 
          status (draft/active/archived), created_at, updated_at

-- Sources
sources: id, project_id, type (sql-ddl/prisma/json-schema/openapi/text-prompt),
         name, content (text), created_at

-- Pipelines
pipelines: id, name, description, category, graph (jsonb),
           free (boolean), price_cents, status (draft/published/deprecated),
           created_at, updated_at

-- Builds
builds: id, project_id, pipeline_id (nullable), source_id (nullable),
        kind (deterministic/ai), code (jsonb), format, filename,
        stats (jsonb), created_at

-- Generations (AI)
generations: id, project_id, prompt, model, tokens_used, 
             build_id, status, created_at

-- Products (Store)
products: id, type (pipeline/template/credit-pack), name, description,
          price_cents, pipeline_id (nullable), created_at

-- Purchases
purchases: id, user_id, product_id, amount_cents, currency, 
           stripe_payment_id, created_at

-- Licenses
licenses: id, user_id, product_id, purchase_id, 
         valid_from, valid_until (nullable), created_at
```

---

## 8. Commands

```bash
# Setup
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed

# Dev
php artisan serve
php artisan queue:listen
php artisan reverb:start
npm run dev

# Test
php artisan test (or ./vendor/bin/pest)
npm run lint
npm run typecheck

# Production
php artisan optimize
php artisan queue:restart
php artisan horizon

# Custom
php artisan valoric:import-pipelines
php artisan valoric:sweep-stale
```

---

## 9. Code Style

### PHP (Laravel conventions + strict types)

```php
<?php

declare(strict_types=1);

namespace App\Services\Compiler\Pipelines;

use App\Contracts\PipelineContract;
use App\Models\Source;
use App\Services\Compiler\IR\Document;
use App\Services\Compiler\Nodes\OutputNode;
use App\Services\Compiler\Nodes\ProcessNode;
use App\Services\Compiler\Nodes\InputNode;

final class SqlToMigrationPipeline implements PipelineContract
{
    public static function name(): string
    {
        return 'sql-to-migration';
    }

    public static function description(): string
    {
        return 'Converts SQL DDL to Laravel migration files.';
    }

    public function execute(Source $source): BuildResult
    {
        $input = new InputNode('sql-ddl');
        $process = new ProcessNode('parse-sql');
        $output = new OutputNode('laravel-migration');

        $ir = $input->process($source->content);
        $transformed = $process->transform($ir);
        $code = $output->emit($transformed);

        return BuildResult::create([
            'code' => $code,
            'format' => 'php',
            'filename' => $this->filenameFor($source),
        ]);
    }
}
```

### TypeScript/React (Inertia pages)

```tsx
// resources/js/Pages/Projects/Show.tsx
import { Head } from '@inertiajs/react'
import { PageProps } from '@/Types'
import AppLayout from '@/Layouts/AppLayout'
import ProjectHeader from '@/Components/Projects/ProjectHeader'
import BuildList from '@/Components/Builds/BuildList'

interface ShowProps extends PageProps {
  project: Project
  builds: Build[]
}

export default function Show({ project, builds, auth }: ShowProps) {
  return (
    <AppLayout user={auth.user}>
      <Head title={project.name} />
      <ProjectHeader project={project} />
      <BuildList builds={builds} />
    </AppLayout>
  )
}
```

---

## 10. Testing Strategy

### PHP (Pest)

- **Unit tests**: `tests/Unit/` — Services, Pipeline nodes, Value objects
- **Feature tests**: `tests/Feature/` — HTTP endpoints, Queue jobs
- **Compiler tests**: `tests/Compiler/` — Pipeline integration tests

```php
// tests/Feature/GenerationTest.php
test('user can generate code from natural language', function () {
    $user = User::factory()->withCredits(10)->create();
    $project = Project::factory()->for($user)->create();

    $this->actingAs($user)
        ->post(route('generations.store', $project), [
            'prompt' => 'Create a blog with posts and comments',
        ])
        ->assertRedirect();

    expect($project->generations)->toHaveCount(1);
});
```

### TypeScript/React

- Component tests: Vitest + Testing Library
- E2E: Playwright (critical flows)

---

## 11. Boundaries

### Always do:
- Run `pest` before commits
- Follow Laravel conventions (don't fight the framework)
- Use Eloquent accessors/mutators, not raw queries in controllers
- Queue long-running work (generations, builds)
- Validate at form request boundaries
- Use resources/transformers for API responses
- Token-only styling (no custom CSS)

### Ask first:
- Adding new composer packages
- Database schema migrations on production
- Changing pipeline IR structure
- Modifying the credit system

### Never do:
- Commit `.env` or secrets
- Run generations synchronously in HTTP requests
- Bypass Laravel's built-in features with custom implementations
- Use raw Blade when Inertia can handle it
- Store build artifacts in the database (use storage)

---

## 12. Success Criteria

- [ ] User can create a project and generate Laravel migrations from SQL DDL
- [ ] User can generate a full CRUD stack (model + controller + Inertia pages) from a schema
- [ ] User can describe an app in natural language and get working Laravel code via Cerebras
- [ ] User can download a generated project as ZIP
- [ ] User can see generation progress in real-time via Reverb
- [ ] Build success rate > 98%
- [ ] Deterministic generation latency < 2s p95
- [ ] AI generation latency < 15s p95
- [ ] All tests pass (`pest` green, `vitest` green)
- [ ] Zero magic values in CSS (token-only)

---

## 13. Open Questions

1. **Cerebras model**: `llama3.1-70b` or newer? → Confirm current available model
2. **GitHub App**: Build in v1 or v2? → Leaning v2 (focus on core generation first)
3. **Self-hosted**: Docker image for enterprise? → Phase 4
4. **Multi-framework**: Support beyond Laravel? → Phase 5 (Laravel first, always)

---

## Appendix A: Related Documents

- `CONTEXT.md` — Domain model and ubiquitous language
- `DESIGN.md` — Design system tokens and visual contract
- `AGENTS.md` — Agent bootstrap and boot sequence
- `CLAUDE.md` — The law (what must be true)
