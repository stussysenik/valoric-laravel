# Valoric — Open Editor

**The open-source AI code editor that generates production-ready Laravel applications at the speed of Cerebras inference.**

Valoric is an **open editor** — a transparent, extensible code generation workspace where every transformation is visible, editable, and owned by you. No black boxes. No vendor lock-in. Just your schema, your prompt, and the fastest AI inference on the planet.

## Why Tonight?

- **Cerebras inference** — sub-second token generation on a dedicated AI accelerator
- **Open editor paradigm** — every generated line is yours to inspect, edit, and ship
- **Deterministic pipelines** — SQL DDL → Laravel migrations, guaranteed correct
- **AI generation** — natural language → full application scaffolding
- **Sellable tonight** — the demo loop is: paste schema → watch code appear → copy production files

## Quick Start

### Prerequisites

- PHP 8.3+
- Composer
- Node.js 20+
- npm
- A [Cerebras API key](https://cloud.cerebras.ai/)

### 1. Clone & Install

```bash
git clone <repo-url> valoric
cd valoric
composer install
npm install
```

### 2. Environment

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env.local` (gitignored) and add your Cerebras key:

```env
CEREBRAS_API_KEY=your-key-here
```

### 3. Database

```bash
php artisan migrate
```

Uses SQLite by default — zero config.

### 4. Run

In two terminals:

```bash
# Terminal 1 — Laravel backend
php artisan serve
```

```bash
# Terminal 2 — Vite frontend
npm run dev
```

Open **http://localhost:8000**

### 5. Authenticate

Click "Sign in with GitHub" — OAuth is pre-wired.

## Development Commands

| Command | What it does |
|---------|-------------|
| `php artisan serve` | Start Laravel dev server on :8000 |
| `npm run dev` | Start Vite HMR dev server |
| `npm run build` | Production build of frontend assets |
| `php artisan migrate` | Run database migrations |
| `php artisan migrate:fresh` | Reset database (dev only) |
| `php artisan test` | Run Pest test suite |
| `npm run typecheck` | TypeScript type checking |
| `npm run lint` | ESLint on frontend |

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  Open Editor                      │
│         (React 19 + Inertia + Tailwind 4)        │
├─────────────────────────────────────────────────┤
│                                                   │
│  ┌─────────────┐    ┌──────────────────────┐    │
│  │  Prompt /    │    │   Code Output         │    │
│  │  Schema      │───▶│   (streaming)         │    │
│  │  Input       │    │   Edit → Copy → Ship  │    │
│  └─────────────┘    └──────────────────────┘    │
│         │                      │                  │
│         ▼                      ▼                  │
│  ┌─────────────┐    ┌──────────────────────┐    │
│  │ Cerebras API │    │  Deterministic        │    │
│  │ (streaming)  │    │  Pipelines            │    │
│  │              │    │  (SQL→Migration)      │    │
│  └─────────────┘    └──────────────────────┘    │
│                                                   │
├─────────────────────────────────────────────────┤
│              Laravel 12 Backend                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ Projects │ │ Sources  │ │ Builds/Generations│ │
│  └──────────┘ └──────────┘ └──────────────────┘ │
└─────────────────────────────────────────────────┘
```

### Key Components

- **`app/Services/CerebrasService.php`** — OpenAI-compatible streaming client for Cerebras inference
- **`app/Http/Controllers/GenerationController.php`** — SSE streaming endpoint
- **`app/Services/Compiler/`** — Deterministic pipeline architecture (SQL → Migration)
- **`resources/js/Pages/Editor/`** — The Open Editor UI with real-time streaming

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Laravel 12, PHP 8.3 |
| Frontend | React 19, TypeScript, Inertia.js |
| Styling | Tailwind CSS 4 |
| Build | Vite 6 |
| AI | Cerebras (OpenAI-compatible, streaming) |
| Auth | GitHub OAuth (Socialite) |
| Database | SQLite (default), MySQL/PG ready |
| Tests | Pest |

## The Open Editor Philosophy

1. **Transparent** — Every generated line is visible in the editor. No hidden transforms.
2. **Editable** — Output goes straight into an editor you control. Modify before you ship.
3. **Deterministic where it counts** → SQL schemas compile to migrations with zero AI variance.
4. **AI where it amplifies** → Natural language prompts generate boilerplate, tests, and scaffolding at Cerebras speed.
5. **Yours** — Export files, copy to clipboard, or download. No lock-in.

## API Reference

### POST `/api/generate`

Stream AI-generated code via Server-Sent Events.

```json
{
  "prompt": "Generate a Laravel User model with fillable fields",
  "model": "llama3.1-8b",
  "stream": true
}
```

Response: SSE stream of tokens.

### POST `/api/projects/{project}/builds`

Trigger deterministic compilation (SQL → Migration).

## Configuration

| Env Var | Purpose |
|---------|---------|
| `CEREBRAS_API_KEY` | Server-side Cerebras API key |
| `CEREBRAS_MODEL` | Model to use (default: `llama3.1-8b`) |
| `CEREBRAS_BASE_URL` | API base URL (default: `https://api.cerebras.ai/v1`) |
| `GITHUB_CLIENT_ID` | GitHub OAuth app ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth app secret |

## Testing

```bash
php artisan test
```

Covers: project CRUD, source management, SQL→migration compilation, authorization.

## License

MIT — use it, ship it, sell it.
