# Valoric — Production Specification

> **B2B SaaS Platform for AI-Powered Laravel + Inertia.js Application Generation**
>
> *Version 1.0 — Deployment Target: Today*

---

## 1. Product Vision & Positioning

### What Valoric Is

Valoric is a **B2B application generation platform** that produces production-ready Laravel 12 + Inertia.js (React/TypeScript) applications from natural language prompts, schemas, and API specifications. It combines:

1. **Deterministic compilation** — Schema → Laravel code with zero AI variance
2. **AI amplification** — Cerebras-powered generation for boilerplate, tests, and scaffolding at sub-second latency
3. **Open editor paradigm** — Every generated line is visible, editable, and owned by the user

### Market Position

| Competitor | Weakness | Valoric Advantage |
|-----------|----------|-------------------|
| Laravel Nova / Filament | Manual CRUD builders, no AI | AI-first, generates full apps |
| V0.dev / Lovable | Next.js only, closed source | Laravel ecosystem, open editor |
| GPT-Engineer | CLI-only, no UI | In-browser streaming editor |
| Appwrite / Supabase | Backend-only | Full-stack Laravel generation |

### Value Proposition

**"Generate a production Laravel + Inertia.js app from a SQL schema in under 30 seconds."**

---

## 2. Technical Architecture

### 2.1 Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Backend** | Laravel | ^12.0 | API, auth, ORM, queue |
| **Frontend** | React + Inertia.js | 19 / ^2.0 | SPA experience |
| **Styling** | Tailwind CSS | ^4.0 | Utility-first CSS |
| **Build** | Vite | ^6.0 | Frontend bundler |
| **AI Inference** | Cerebras | API | Sub-second streaming LLM |
| **Auth** | Laravel Socialite | ^5.16 | GitHub OAuth |
| **Database** | SQLite / MySQL / PostgreSQL | — | App data |
| **Cache** | Database / Redis | — | Session, cache |
| **Queue** | Sync / Database / Redis | — | Background jobs |
| **Payments** | Stripe | ^15 | B2B billing |
| **Tests** | Pest | ^3.0 | PHP testing |
| **Type Safety** | TypeScript | ^5.6 | Frontend types |

### 2.2 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                                │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              React 19 + Inertia.js SPA                         │  │
│  │  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │ Editor  │ │ Projects │ │ Marketplace│ │ Team Management │  │  │
│  │  │ (SSE)   │ │ CRUD     │ │ Storefront│ │ Organizations   │  │  │
│  │  └────┬────┘ └────┬─────┘ └────┬──────┘ └───────┬──────────┘  │  │
│  └───────┼───────────┼────────────┼────────────────┼─────────────┘  │
└──────────┼───────────┼────────────┼────────────────┼────────────────┘
           │           │            │                │
           ▼           ▼            ▼                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     LARAVEL 12 BACKEND                               │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────┐   │
│  │ Generation │ │  Compiler  │ │  Billing   │ │    Auth        │   │
│  │ Controller │ │  Service   │ │  Service   │ │  (Socialite)   │   │
│  │ (SSE)      │ │ (Pipeline) │ │  (Stripe)  │ │                │   │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └────────────────┘   │
│        │              │              │                               │
│  ┌─────┴──────────────┴──────────────┴─────────────────────────┐    │
│  │                    Eloquent ORM / Database                    │    │
│  └──────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
           │              │              │
           ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Cerebras   │ │    Stripe    │ │   GitHub     │
│   API        │ │    API       │ │   OAuth      │
│ (streaming)  │ │ (billing)    │ │ (auth)       │
└──────────────┘ └──────────────┘ └──────────────┘
```

### 2.3 Request Flow — AI Generation

```
1. User types prompt in Editor
2. POST /api/generate (with CSRF + auth)
3. GenerationController validates + authorizes
4. CerebrasService.stream() opens HTTP stream to Cerebras
5. Tokens streamed back via SSE (text/event-stream)
6. React receives tokens, appends to output in real-time
7. Generation record persisted with token count + status
8. User edits output → copies / downloads / saves to project
```

### 2.4 Request Flow — Deterministic Compilation

```
1. User adds SQL DDL source to project
2. POST /projects/{id}/builds with source_id
3. BuildController resolves pipeline from source type
4. Compiler dispatches to SqlToMigrationPipeline
5. SQL parsed → columns extracted → Laravel migration generated
6. Build record created with code (JSON), stats, filename
7. Redirect to Builds/Show with file viewer
8. User copies migration or downloads
```

---

## 3. Data Model

### 3.1 Entity Relationship Diagram

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────┐
│   users      │────<│ organization_user│>────│ organizations│
│──────────────│     └──────────────────┘     │──────────────│
│ id           │                              │ id           │
│ name         │     ┌──────────────┐         │ name         │
│ email        │────<│   projects   │         │ slug         │
│ github_id    │     │──────────────│         │ owner_id     │
│ avatar_url   │     │ id           │         │ plan         │
│ plan         │     │ user_id      │         └──────────────┘
│ credits      │     │ org_id       │
└──────────────┘     │ name         │
                     │ description  │
                     │ status       │
                     └──────┬───────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
       ┌──────────┐  ┌───────────┐  ┌────────────┐
       │ sources  │  │  builds   │  │generations │
       │──────────│  │───────────│  │────────────│
       │ id       │  │ id        │  │ id         │
       │project_id│  │project_id │  │project_id  │
       │ type     │  │source_id  │  │ prompt     │
       │ name     │  │pipeline_id│  │ model      │
       │ content  │  │ kind      │  │ tokens     │
       └──────────┘  │ code      │  │ status     │
                     │ format    │  │ error      │
                     │ filename  │  │ completed  │
                     │ stats     │  └────────────┘
                     └───────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  pipelines   │<────│   products   │<────│  purchases   │
│──────────────│     │──────────────│     │──────────────│
│ id           │     │ id           │     │ id           │
│ name         │     │ type         │     │ user_id      │
│ description  │     │ name         │     │ product_id   │
│ category     │     │ description  │     │ amount_cents │
│ graph        │     │ price_cents  │     │ currency     │
│ free         │     │ pipeline_id  │     │ stripe_pi_id │
│ price_cents  │     │ credits      │     └──────┬───────┘
│ status       │     └──────────────┘            │
└──────────────┘                                 ▼
                                          ┌──────────────┐
                                          │   licenses   │
                                          │──────────────│
                                          │ id           │
                                          │ user_id      │
                                          │ product_id   │
                                          │ purchase_id  │
                                          │ valid_from   │
                                          │ valid_until  │
                                          └──────────────┘
```

### 3.2 Model Specifications

#### User
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | Auto-increment |
| name | string | no | Display name |
| email | string | no | Unique |
| password | string | yes | Nullable for OAuth-only |
| github_id | string | yes | Unique, from OAuth |
| avatar_url | string | yes | From GitHub |
| plan | enum | no | free, pro, team, agency |
| credits_remaining | int | no | AI generation credits |
| email_verified_at | timestamp | yes | |
| remember_token | string | yes | |
| timestamps | | | created_at, updated_at |

#### Organization
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| name | string | no | |
| slug | string | no | Unique, URL-safe |
| owner_id | FK users | no | |
| plan | enum | no | free, pro, team, agency |
| timestamps | | | |

#### Organization_User (pivot)
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| organization_id | FK | no | |
| user_id | FK | no | |
| role | enum | no | owner, admin, member, viewer |
| timestamps | | | |

#### Project
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| organization_id | FK | yes | Nullable (personal projects) |
| user_id | FK | no | Creator/owner |
| name | string | no | |
| description | text | yes | |
| status | string | no | draft, active, archived |
| timestamps | | | |

#### Source
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| project_id | FK | no | Cascade delete |
| type | enum | no | sql-ddl, prisma, json-schema, openapi, graphql, text-prompt |
| name | string | no | Human-readable label |
| content | text | no | Raw source content |
| timestamps | | | |

#### Build
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| project_id | FK | no | Cascade delete |
| pipeline_id | FK | yes | Which pipeline produced this |
| source_id | FK | yes | Source used (nullable for AI-only) |
| kind | enum | no | deterministic, ai |
| code | jsonb | no | Map of filename → content |
| format | string | no | php, tsx, ts, etc. |
| filename | string | no | Primary filename |
| stats | jsonb | no | files, tables, lines counts |
| created_at | timestamp | no | |

#### Generation
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| project_id | FK | no | |
| prompt | text | no | User's prompt |
| model | string | no | Cerebras model used |
| tokens_used | int | no | Actual tokens consumed |
| status | enum | no | pending, processing, completed, failed |
| error_message | text | yes | Error details if failed |
| completed_at | timestamp | yes | |
| created_at | timestamp | no | |

#### Pipeline (Marketplace)
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| name | string | no | |
| description | text | yes | |
| category | string | no | e.g., "orm", "api", "auth" |
| graph | jsonb | yes | Pipeline DAG definition |
| free | boolean | no | Is it free? |
| price_cents | int | no | Price if not free |
| status | enum | no | draft, published, deprecated |
| timestamps | | | |

#### Product (Marketplace)
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| type | enum | no | pipeline, template, credit-pack |
| name | string | no | |
| description | text | yes | |
| price_cents | int | no | |
| pipeline_id | FK | yes | For pipeline products |
| credits | int | yes | For credit packs |
| timestamps | | | |

#### Purchase
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| user_id | FK | no | |
| product_id | FK | no | |
| amount_cents | int | no | Actual amount charged |
| currency | string | no | usd |
| stripe_payment_intent_id | string | yes | Stripe reference |
| created_at | timestamp | no | |

#### License
| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | bigint PK | no | |
| user_id | FK | no | |
| product_id | FK | no | |
| purchase_id | FK | no | |
| valid_from | timestamp | no | |
| valid_until | timestamp | yes | Null = lifetime |
| created_at | timestamp | no | |

---

## 4. API Specification

### 4.1 Authentication

All API routes require `auth` middleware. Session-based via Laravel's built-in auth + CSRF.

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/auth/github/redirect` | Redirect to GitHub OAuth |
| GET | `/auth/github/callback` | OAuth callback, creates session |
| POST | `/logout` | Destroy session |

### 4.2 Generation (AI)

| Method | Route | Auth | Throttle | Description |
|--------|-------|------|----------|-------------|
| POST | `/api/generate` | Yes | 30/min | Stream AI-generated code via SSE |

**Request:**
```json
{
  "prompt": "Generate a Laravel User model with relationships",
  "model": "llama3.1-8b",
  "project_id": 1
}
```

**Response (SSE):**
```
event: ready
data: {"status": "streaming"}

event: token
data: {"content": "<?php"}

event: token
data: {"content": "\n\nnamespace"}

event: done
data: {"status": "completed", "length": 1247}
```

### 4.3 Projects

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/projects` | Yes | List user's projects |
| GET | `/projects/create` | Yes | Create form (Inertia) |
| POST | `/projects` | Yes | Create project |
| GET | `/projects/{project}` | Yes | Show project with sources + builds |
| GET | `/projects/{project}/edit` | Yes | Edit form (Inertia) |
| PATCH | `/projects/{project}` | Yes | Update project |
| DELETE | `/projects/{project}` | Yes | Delete project |

### 4.4 Sources

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/projects/{project}/sources` | Yes | Add source to project |
| GET | `/projects/{project}/sources/{source}` | Yes | Show source + its builds |
| DELETE | `/projects/{project}/sources/{source}` | Yes | Delete source |

### 4.5 Builds (Deterministic Compilation)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/projects/{project}/builds` | Yes | Trigger compilation |
| GET | `/projects/{project}/builds/{build}` | Yes | Show build output |

**Build Request:**
```json
{
  "source_id": 5,
  "pipeline": "sql-to-migration"  // optional, auto-detected from source type
}
```

### 4.6 Marketplace (New)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/marketplace` | Yes | List published pipelines/products |
| GET | `/marketplace/{product}` | Yes | Show product detail |
| POST | `/marketplace/{product}/purchase` | Yes | Purchase product (Stripe) |
| GET | `/licenses` | Yes | List user's licenses |

### 4.7 Team Management (New)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/organizations` | Yes | List user's organizations |
| POST | `/organizations` | Yes | Create organization |
| GET | `/organizations/{org}` | Yes | Show org with members |
| POST | `/organizations/{org}/members` | Yes | Invite member |
| PATCH | `/organizations/{org}/members/{user}` | Yes | Update role |
| DELETE | `/organizations/{org}/members/{user}` | Yes | Remove member |

### 4.8 Billing (New)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/billing/checkout` | Yes | Create Stripe checkout session |
| GET | `/billing/portal` | Yes | Redirect to Stripe Customer Portal |
| POST | `/billing/webhook` | No | Stripe webhook (CSRF exempt) |

---

## 5. Frontend Specification

### 5.1 Page Routes (Inertia.js)

| Route | Component | Description |
|-------|-----------|-------------|
| `/dashboard` | `Dashboard/Index.tsx` | Overview with stats + recent projects |
| `/editor` | `Editor/Index.tsx` | AI code generation with streaming |
| `/editor/{projectId}` | `Editor/Index.tsx` | Editor scoped to a project |
| `/projects` | `Projects/Index.tsx` | List all projects |
| `/projects/create` | `Projects/Create.tsx` | New project form |
| `/projects/{id}` | `Projects/Show.tsx` | Project detail with sources + builds |
| `/projects/{id}/edit` | `Projects/Edit.tsx` | Edit project form |
| `/projects/{id}/sources/{id}` | `Sources/Show.tsx` | Source detail with builds |
| `/projects/{id}/builds/{id}` | `Builds/Show.tsx` | Build output viewer |
| `/marketplace` | `Marketplace/Index.tsx` | Browse pipelines + products |
| `/marketplace/{id}` | `Marketplace/Show.tsx` | Product detail + purchase |
| `/settings` | `Settings/Index.tsx` | User profile + plan |
| `/settings/organization` | `Settings/Organization.tsx` | Team management |

### 5.2 Component Library

#### Existing Components
- `AppLayout` — Sidebar navigation + main content area
- `EmptyState` — Placeholder for empty lists
- `ProjectCard` — Project list item

#### New Components Required

| Component | Location | Purpose |
|-----------|----------|---------|
| `SourceForm` | `Components/Sources/SourceForm.tsx` | Add/edit source with type selector |
| `BuildViewer` | `Components/Builds/BuildViewer.tsx` | Multi-file code viewer with tabs |
| `FileTree` | `Components/Builds/FileTree.tsx` | Navigate generated files |
| `PromptInput` | `Components/Editor/PromptInput.tsx` | Prompt textarea with examples |
| `StreamOutput` | `Components/Editor/StreamOutput.tsx` | Real-time streaming output |
| `TokenCounter` | `Components/Editor/TokenCounter.tsx` | Live token/s display |
| `ProductCard` | `Components/Marketplace/ProductCard.tsx` | Marketplace listing card |
| `PricingTable` | `Components/Marketplace/PricingTable.tsx` | Plan comparison table |
| `MemberList` | `Components/Organization/MemberList.tsx` | Team members table |
| `InviteModal` | `Components/Organization/InviteModal.tsx` | Invite team member |
| `PlanBadge` | `Components/UI/PlanBadge.tsx` | Display user/org plan |
| `StatusBadge` | `Components/UI/StatusBadge.tsx` | Generic status indicator |
| `CopyButton` | `Components/UI/CopyButton.tsx` | Copy to clipboard with feedback |
| `DownloadButton` | `Components/UI/DownloadButton.tsx` | Download file |
| `MarkdownRenderer` | `Components/UI/MarkdownRenderer.tsx` | Render markdown content |

### 5.3 Editor Experience (Core Feature)

The Open Editor is the primary interface. Spec:

**Left Panel — Prompt Input**
- Textarea with monospace font
- Example prompts as clickable chips
- Keyboard shortcut: ⌘+Enter to generate
- Model selector dropdown (when multiple available)
- Project selector (to scope generation)
- Token count display

**Right Panel — Streaming Output**
- Real-time token streaming (SSE)
- Auto-scroll to bottom
- Green terminal-style text
- Copy / Download / Clear buttons
- Editable (user can modify before saving)
- Token speed display (tok/s)
- Completion status indicator

**Bottom Bar — Stats**
- Tokens generated
- Elapsed time
- Tokens/second
- Character count

---

## 6. AI Integration Specification

### 6.1 Cerebras Service

**File:** `app/Services/CerebrasService.php`

| Method | Signature | Description |
|--------|-----------|-------------|
| `stream()` | `(string $prompt, callable $onToken, callable $onComplete, callable $onError, ?string $model, ?Project $project): void` | Streaming generation |
| `complete()` | `(string $prompt, ?string $model): string` | Non-streaming generation |

**Configuration (.env):**
```env
CEREBRAS_API_KEY=your-key-here
CEREBRAS_BASE_URL=https://api.cerebras.ai/v1
CEREBRAS_MODEL=llama3.1-8b
```

**System Prompt:**
```
You are an expert Laravel developer. Generate clean, production-ready PHP code.
Only output code — no explanations, no markdown fences unless they are part
of the code itself.
```

### 6.2 Generation Pipeline

For full app generation (beyond single-file), the pipeline:

1. **Schema Analysis** — Parse SQL/Prisma/JSON Schema to extract entities
2. **Model Generation** — Generate Eloquent models with relationships
3. **Migration Generation** — Generate migrations (deterministic)
4. **Controller Generation** — Generate API/resource controllers
5. **Request Generation** — Generate Form Request classes for validation
6. **Resource Generation** — Generate API Resources (transformers)
7. **Route Generation** — Generate route definitions
8. **Inertia Page Generation** — Generate React + Inertia pages (Index, Show, Create, Edit)
9. **Test Generation** — Generate Pest tests
10. **Seeder Generation** — Generate seeders and factories

### 6.3 Prompt Templates

Each pipeline stage uses a specialized prompt template:

**Model Generation:**
```
Generate a Laravel Eloquent model for the table "{{ table }}".
Columns: {{ columns }}
Include: fillable, hidden, casts, relationships.
Follow Laravel 12 conventions. Only output the PHP file.
```

**Inertia Page Generation:**
```
Generate a React + TypeScript Inertia.js page for {{ action }} {{ model }}.
Use Tailwind CSS 4 classes. Import from @inertiajs/react.
Include proper typing. Only output the TSX file.
```

### 6.4 Credit System

- Each generation consumes credits based on tokens used
- Free plan: 100 credits/month
- Pro plan: 1000 credits/month + $0.01/credit overage
- Team plan: 5000 credits/month shared
- Agency plan: Unlimited

---

## 7. Marketplace Specification

### 7.1 Product Types

| Type | Description | Example |
|------|-------------|---------|
| `pipeline` | A compilation pipeline for a specific source type | "Prisma → Laravel" |
| `template` | Pre-built app templates | "SaaS Starter Kit" |
| `credit-pack` | Bulk AI generation credits | "5000 Credits Pack" |

### 7.2 Initial Pipeline Products

| Pipeline | Source Type | Price | Description |
|----------|-------------|-------|-------------|
| SQL DDL → Laravel | sql-ddl | Free | Convert SQL to migrations |
| Prisma → Laravel | prisma | $19 | Prisma schema to full Laravel app |
| JSON Schema → Laravel | json-schema | $19 | JSON Schema to models + API |
| OpenAPI → Laravel | openapi | $29 | OpenAPI spec to full API |
| GraphQL → Laravel | graphql | $29 | GraphQL schema to Laravel |

### 7.3 Template Products

| Template | Stack | Price | Description |
|----------|-------|-------|-------------|
| SaaS Starter | Laravel + Inertia | $49 | Auth, billing, teams, dashboard |
| API Boilerplate | Laravel | $29 | API auth, resources, docs |
| Admin Panel | Laravel + Inertia | $39 | CRUD generator, charts, tables |

### 7.4 Purchase Flow

1. User browses marketplace
2. Clicks product → Product detail page
3. Clicks "Buy" → Stripe Checkout Session created
4. Redirect to Stripe → User pays
5. Stripe webhook fires → License created
6. User redirected back → Product available in dashboard

---

## 8. Monetization / Business Model

### 8.1 Pricing Tiers

| Plan | Price | Credits | Pipelines | Team Members | Support |
|------|-------|---------|-----------|--------------|---------|
| **Free** | $0 | 100/mo | 1 (SQL only) | 1 | Community |
| **Pro** | $29/mo | 1,000/mo | 5 | 1 | Email |
| **Team** | $99/mo | 5,000/mo | All | 10 | Priority |
| **Agency** | $299/mo | Unlimited | All + custom | Unlimited | Dedicated |

### 8.2 Revenue Streams

1. **Subscriptions** — Monthly/annual SaaS plans
2. **Marketplace** — One-time purchases of pipelines/templates (30% platform fee)
3. **Credit Packs** — Bulk credit purchases for overage
4. **Enterprise** — Custom pricing for large teams

### 8.3 Stripe Integration

- Stripe Checkout for one-time purchases
- Stripe Billing Portal for subscription management
- Webhook events: `checkout.session.completed`, `customer.subscription.updated`, `invoice.payment_failed`
- Products and Prices managed in Stripe Dashboard

---

## 9. Deployment Specification

### 9.1 Infrastructure Requirements

| Component | Requirement |
|-----------|-------------|
| **Server** | PHP 8.3+, Composer, Node.js 20+, npm |
| **Database** | SQLite (dev), MySQL 8+ or PostgreSQL 15+ (prod) |
| **Queue** | Database (dev), Redis (prod) |
| **Cache** | Database (dev), Redis (prod) |
| **Storage** | Local (dev), S3 (prod) |
| **CDN** | Cloudflare (prod) |

### 9.2 Deployment Targets (Priority Order)

#### Option A: Laravel Forge + DigitalOcean (Recommended for Today)
1. Provision DO droplet (2GB RAM, 1 vCPU)
2. Configure Forge with PHP 8.3, Nginx, MySQL
3. Set up deploy script:
   ```bash
   cd /var/www/valoric
   git pull origin main
   composer install --no-interaction --prefer-dist --optimize-autoloader
   php artisan migrate --force
   php artisan optimize
   npm ci && npm run build
   php artisan queue:restart
   ```
4. Configure SSL via Let's Encrypt
5. Set up GitHub webhook for auto-deploy

#### Option B: Railway / Render (PaaS)
1. Connect GitHub repo
2. Set environment variables
3. Auto-deploy on push to main
4. Add MySQL/PostgreSQL plugin

#### Option C: Vercel (Frontend) + Laravel Vapor (Backend)
- Decoupled: Vercel hosts built frontend, Vapor hosts Laravel
- More complex but more scalable

### 9.3 Environment Variables (Production)

```env
APP_NAME=Valoric
APP_ENV=production
APP_KEY=base64:...
APP_DEBUG=false
APP_URL=https://valoric.dev

DB_CONNECTION=mysql
DB_HOST=...
DB_PORT=3306
DB_DATABASE=valoric
DB_USERNAME=...
DB_PASSWORD=...

CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis

CEREBRAS_API_KEY=...
CEREBRAS_MODEL=llama3.1-8b

GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...

STRIPE_KEY=pk_live_...
STRIPE_SECRET=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=...

REDIS_HOST=...
REDIS_PASSWORD=...
REDIS_PORT=6379
```

### 9.4 Pre-Deployment Checklist

- [ ] All tests pass (`php artisan test`, `npm run typecheck`, `npm run lint`)
- [ ] Assets built (`npm run build`)
- [ ] Migrations run (`php artisan migrate --force`)
- [ ] Cache cleared (`php artisan optimize:clear`)
- [ ] Config cached (`php artisan config:cache`)
- [ ] Routes cached (`php artisan route:cache`)
- [ ] Queue worker running (supervisor config)
- [ ] SSL certificate installed
- [ ] Environment variables set
- [ ] Storage linked (`php artisan storage:link`)
- [ ] Cerebras API key valid
- [ ] GitHub OAuth credentials set
- [ ] Stripe keys configured
- [ ] Error tracking (Sentry/Flare) configured
- [ ] Backup strategy in place

---

## 10. Development Phases

### Phase 1: Foundation (Current State)
- ✅ Laravel 12 + React 19 + Inertia.js setup
- ✅ GitHub OAuth authentication
- ✅ Project CRUD
- ✅ Source management (SQL DDL input)
- ✅ SQL → Migration deterministic pipeline
- ✅ AI generation via Cerebras streaming
- ✅ Open Editor UI
- ✅ Build output viewer
- ✅ Database schema (all models)

### Phase 2: Marketplace & Billing (Next)
- [ ] Stripe integration (checkout, webhooks, portal)
- [ ] Product listing page
- [ ] Product detail + purchase flow
- [ ] License management
- [ ] Credit pack purchases
- [ ] Plan upgrade/downgrade

### Phase 3: Teams & Organizations
- [ ] Organization CRUD
- [ ] Member invitation system
- [ ] Role-based access control
- [ ] Team-scoped projects
- [ ] Organization billing

### Phase 4: Full App Generation
- [ ] Prisma → Laravel pipeline
- [ ] JSON Schema → Laravel pipeline
- [ ] OpenAPI → Laravel pipeline
- [ ] Multi-file generation (models, controllers, views, routes, tests)
- [ ] Inertia.js page generation
- [ ] Template system (pre-built starters)

### Phase 5: Production Hardening
- [ ] Rate limiting per plan
- [ ] Usage analytics
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring
- [ ] API documentation (Scribe)
- [ ] Automated backups
- [ ] CDN integration

### Phase 6: Scale
- [ ] Queue workers for generation
- [ ] Redis cache
- [ ] Database read replicas
- [ ] Horizontal scaling
- [ ] Enterprise features (SSO, audit logs)

---

## 11. Security Considerations

| Concern | Mitigation |
|---------|------------|
| SQL injection | Eloquent ORM, parameterized queries |
| XSS | Inertia.js auto-escapes, CSP headers |
| CSRF | Laravel CSRF token, SameSite cookies |
| Mass assignment | `$fillable` on all models |
| Authorization | Policies on all resource controllers |
| API rate limiting | throttle middleware, per-plan limits |
| File upload validation | Type + size limits, storage isolation |
| Secrets management | `.env` never committed, `.env.local` gitignored |
| Dependency scanning | `composer audit`, `npm audit` |

---

## 12. Testing Strategy

### Backend (Pest)

| Test Type | Location | Coverage |
|-----------|----------|----------|
| Unit | `tests/Unit/Services/` | CerebrasService, Compiler, Pipelines |
| Feature | `tests/Feature/Http/` | All controllers |
| Feature | `tests/Feature/Auth/` | OAuth flow |
| Feature | `tests/Feature/Marketplace/` | Purchase + license flow |
| Feature | `tests/Feature/Generation/` | SSE streaming |

### Frontend (TypeScript)

| Tool | Purpose |
|------|---------|
| `tsc --noEmit` | Type checking |
| ESLint | Code quality |
| Vitest (future) | Component tests |
| Playwright (future) | E2E tests |

### Key Test Cases

1. User can sign in with GitHub
2. User can create a project
3. User can add a SQL DDL source
4. User can compile SQL to Laravel migration
5. User can stream AI generation
6. User can copy/download generated code
7. User can purchase a product via Stripe
8. License is created after purchase
9. Team member can be invited
10. Team member can access shared projects

---

## 13. API Rate Limits

| Plan | Generation API | Build API | Marketplace |
|------|---------------|-----------|-------------|
| Free | 10/hour | 20/hour | 60/min |
| Pro | 30/min | 60/min | 120/min |
| Team | 60/min | 120/min | 240/min |
| Agency | Unlimited | Unlimited | Unlimited |

---

## 14. File Structure (Target)

```
valoric-laravel/
├── app/
│   ├── Contracts/
│   │   └── PipelineContract.php
│   ├── Enums/
│   │   ├── BuildKind.php
│   │   ├── GenerationStatus.php
│   │   ├── MembershipRole.php
│   │   ├── PipelineStatus.php
│   │   ├── PlanType.php
│   │   ├── ProductType.php
│   │   └── SourceType.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/
│   │   │   │   ├── GitHubController.php
│   │   │   │   └── LogoutController.php
│   │   │   ├── BillingController.php          [NEW]
│   │   │   ├── BuildController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── GenerationController.php
│   │   │   ├── MarketplaceController.php       [NEW]
│   │   │   ├── OrganizationController.php      [NEW]
│   │   │   ├── ProjectController.php
│   │   │   ├── SettingsController.php          [NEW]
│   │   │   └── SourceController.php
│   │   ├── Middleware/
│   │   │   ├── EnsureUserRole.php
│   │   │   └── HandleInertiaRequests.php
│   │   └── Requests/
│   │       ├── StoreOrganizationRequest.php    [NEW]
│   │       ├── StoreProjectRequest.php
│   │       └── StoreSourceRequest.php
│   ├── Models/
│   │   ├── Build.php
│   │   ├── Generation.php
│   │   ├── License.php
│   │   ├── Organization.php
│   │   ├── Pipeline.php
│   │   ├── Product.php
│   │   ├── Project.php
│   │   ├── Purchase.php
│   │   ├── Source.php
│   │   └── User.php
│   ├── Policies/
│   │   ├── OrganizationPolicy.php             [NEW]
│   │   └── ProjectPolicy.php
│   ├── Providers/
│   │   └── AppServiceProvider.php
│   └── Services/
│       ├── BillingService.php                 [NEW]
│       ├── CerebrasService.php
│       ├── Compiler/
│       │   ├── BuildResult.php
│       │   ├── Compiler.php
│       │   └── Pipelines/
│       │       ├── JsonSchemaToLaravel.php     [NEW]
│       │       ├── OpenApiToLaravel.php        [NEW]
│       │       ├── PrismaToLaravel.php         [NEW]
│       │       └── SqlToMigrationPipeline.php
│       └── MarketplaceService.php             [NEW]
├── config/
│   ├── app.php
│   ├── services.cerebras.php
│   ├── services.php
│   └── stripe.php                             [NEW]
├── database/
│   ├── factories/
│   ├── migrations/
│   └── seeders/                               [NEW]
├── resources/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   ├── app.tsx
│   │   ├── Components/
│   │   │   ├── Builds/
│   │   │   │   ├── BuildViewer.tsx            [NEW]
│   │   │   │   └── FileTree.tsx               [NEW]
│   │   │   ├── Editor/
│   │   │   │   ├── PromptInput.tsx            [NEW]
│   │   │   │   ├── StreamOutput.tsx           [NEW]
│   │   │   │   └── TokenCounter.tsx           [NEW]
│   │   │   ├── Marketplace/
│   │   │   │   ├── PricingTable.tsx           [NEW]
│   │   │   │   └── ProductCard.tsx            [NEW]
│   │   │   ├── Organization/
│   │   │   │   ├── InviteModal.tsx            [NEW]
│   │   │   │   └── MemberList.tsx             [NEW]
│   │   │   ├── Projects/
│   │   │   │   └── ProjectCard.tsx
│   │   │   ├── Sources/
│   │   │   │   └── SourceForm.tsx             [NEW]
│   │   │   └── UI/
│   │   │       ├── CopyButton.tsx             [NEW]
│   │   │       ├── DownloadButton.tsx         [NEW]
│   │   │       ├── EmptyState.tsx
│   │   │       ├── PlanBadge.tsx              [NEW]
│   │   │       └── StatusBadge.tsx            [NEW]
│   │   ├── Layouts/
│   │   │   └── AppLayout.tsx
│   │   ├── Pages/
│   │   │   ├── Builds/
│   │   │   │   └── Show.tsx
│   │   │   ├── Dashboard/
│   │   │   │   └── Index.tsx
│   │   │   ├── Editor/
│   │   │   │   └── Index.tsx
│   │   │   ├── Marketplace/
│   │   │   │   ├── Index.tsx                  [NEW]
│   │   │   │   └── Show.tsx                    [NEW]
│   │   │   ├── Projects/
│   │   │   │   ├── Create.tsx
│   │   │   │   ├── Edit.tsx
│   │   │   │   ├── Index.tsx
│   │   │   │   └── Show.tsx
│   │   │   ├── Settings/
│   │   │   │   ├── Index.tsx                  [NEW]
│   │   │   │   └── Organization.tsx           [NEW]
│   │   │   └── Sources/
│   │   │       └── Show.tsx
│   │   ├── Types/
│   │   │   └── index.ts
│   │   └── global.d.ts
│   └── views/
│       └── app.blade.php
├── routes/
│   ├── api.php
│   ├── console.php
│   └── web.php
├── tests/
│   ├── Feature/
│   ├── Pest.php
│   └── Unit/
├── .env
├── .env.example
├── .env.local
├── .gitignore
├── artisan
├── composer.json
├── composer.lock
├── package.json
├── package-lock.json
├── phpunit.xml
├── SPEC.md                                    [THIS FILE]
├── tsconfig.json
└── vite.config.js
```

---

## 15. Success Metrics

| Metric | Target (Month 1) | Target (Month 6) |
|--------|-------------------|-------------------|
| Registered users | 500 | 10,000 |
| Projects created | 1,000 | 25,000 |
| AI generations | 5,000 | 200,000 |
| Paid conversions | 25 | 500 |
| MRR | $1,000 | $25,000 |
| Avg. generation time | <3s | <1s |
| User retention (D30) | 20% | 40% |
| NPS | 30 | 50 |

---

## 16. Immediate Next Steps (Today)

1. ✅ Spec written
2. Set up Cerebras API key in `.env.local`
3. Configure GitHub OAuth credentials
4. Run `php artisan migrate` to ensure schema is current
5. Verify `npm run dev` + `php artisan serve` work
6. Test the Open Editor with a real prompt
7. Test SQL → Migration pipeline with sample DDL
8. Set up Stripe account + products
9. Deploy to production (Forge + DO or Railway)
10. Share with first 10 users for feedback

---

*End of Specification — Valoric v1.0*
