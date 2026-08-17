# AGENTS.md — Valoric Laravel Edition

> The universal agent bootstrap. Every model reads this file first. Claude, Gemini, GPT — none is the source of truth. The documents are the source of truth. The gates are the quality enforcement. The model is a replaceable builder.

---

## Boot Sequence — in order, every session

1. **This file** — the shared bootstrap (you are here)
2. **`CLAUDE.md`** — the law; what must be true
3. **`SPEC.md`** — the product specification
4. **`CONTEXT.md`** — the domain model and ubiquitous language
5. **`DESIGN.md`** — the face earns its tokens (for any UI work)
6. **`openspec/`** — active change proposals (if any)

Do not read broadly. Read the slice's spec and its source. Research is 2–3 targeted reads per question, not a full-repo scan.

---

## The Document Map — where each question is answered

| Question | File |
|---|---|
| What must be true? | `CLAUDE.md` |
| What are we building? | `SPEC.md` |
| What is the domain language? | `CONTEXT.md` |
| What do colors, sizes, spacing look like? | `DESIGN.md` |
| What changes are in progress? | `openspec/changes/` |
| How is the build verified? | `CLAUDE.md` (§ Verification) |
| What is the git discipline? | `CLAUDE.md` (§ Git Protocol) |

A settled question is re-read, never re-derived.

---

## Before Acting — the five gates

1. Translate the raw request from `-1 → 0`: user, job, artifact, constraints, approval boundary, loss functions, mode, and falsifiable gate.
2. Translate the brief from `0 → 1`: relevant context, red repro, smallest vertical slice, focused verification, critic pass, and durable checkpoint.
3. State facts, inferences, hypotheses, and `NOT PROVEN` claims separately.
4. Ask only a blocking question. Otherwise choose a reversible default and act.
5. Never use generated LOC, agent activity, or green internal tests as a substitute for user value, trust, payment, or artifact quality.

---

## Design System Discipline — every pixel, every session

The token set is closed (`DESIGN.md`). Every surface paints `UI = f(theme, document)`.

- **12 colors** (dark/light): bg, surface, surface-2, border, border-strong, text, text-dim, text-faint, accent, accent-hover, accent-pressed, danger
- **6 type sizes**: display 28, title 20, heading 15, body 13, label 12, caption 11
- **9 spacing values**: 2, 4, 8, 12, 16, 24, 32, 48, 64
- **5 radii**: control 2, card 4, panel 6, dialog 8, pill 999
- **5 motion durations**: instant 0, fast 90, base 150, slow 240, deliberate 360

A hex literal, a px literal, or a color outside this set is a defect. A new token is a decision, not a convenience.

---

## Laravel Discipline — the framework is the platform

Laravel is not a tool we use. It IS the platform. Fighting it is a defect.

- **Use Eloquent.** No raw queries in controllers. No repository pattern wrapping Eloquent.
- **Use Form Requests.** Validation lives in `app/Http/Requests/`, not controllers.
- **Use Jobs.** Long-running work (generations, builds) is queued. Always.
- **Use Resources.** API responses use `JsonResource` classes. No ad-hoc arrays.
- **Use Services.** Business logic lives in `app/Services/`, not controllers or models.
- **Use Events.** Side effects (emails, broadcasts) are event-driven.
- **Use Policies.** Authorization is in `app/Policies/`, not inline checks.
- **Use Inertia.** Frontend is React via Inertia. No API layer. No separate SPA.

---

## Code Style Mandate

### PHP

- `declare(strict_types=1);` in every file.
- Final classes by default. Composition over inheritance.
- Typed properties and return types everywhere.
- No `mixed` unless interfacing with untyped external data.
- Enums over class constants for closed sets.
- Actions for single-purpose operations (e.g., `CreateProject`, `DispatchGeneration`).

### TypeScript/React

- Strict TypeScript. No `any` unless interfacing with untyped external data.
- Components are "dumb" — they dispatch intents via Inertia and render props.
- No business logic in components.
- Discriminated unions for component state (loading | success | error).
- `readonly` props everywhere.

---

## Generative Quality — the depth gate

Every generated Laravel app, template, or component must pass:

1. **Grammar-valid fold**: Generated PHP passes `php -l`. Generated TS passes `tsc --noEmit`.
2. **Component count**: Meets `MIN_COMPONENTS` bounds for the pipeline.
3. **Determinism**: Building twice produces byte-identical output (for deterministic pipelines).
4. **Responsiveness**: Generated pages readable at 320/768/1440px.
5. **Named refusals**: Every rejection names its rule and path.
6. **Token-only**: Zero literal hex colors or px sizes in generated CSS.

---

## The levelsio Mandate

Build like levelsio. Ship fast. One developer. One codebase.

- **No microservices.** Laravel monolith. Queue workers scale horizontally when needed.
- **No over-engineering.** Use Laravel's built-in features. Don't build frameworks on top of the framework.
- **Ship the smallest thing that delivers value.** Then iterate.
- **Revenue first.** If it doesn't make money or prove value, it doesn't ship.
- **One repo.** No packages, no submodules, no monorepo tooling. Just Laravel.

---

## Verification

Before any commit:

```bash
./vendor/bin/pest          # PHP tests pass
npm run lint               # ESLint clean
npm run typecheck          # TypeScript clean
```

Gates are green before merge. No exceptions.

---

## Git Protocol

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`
- Branch from `main`, PR back to `main`.
- PR title matches the spec section it implements.
- Squash merge. Clean history.
- No direct commits to `main`.

---

## OpenSpec Integration

Every non-trivial change starts as an OpenSpec change proposal:

```
openspec/changes/
  <change-name>/
    proposal.md     — What and why
    spec.md         — The specification delta
    design.md       — Design decisions (if UI)
    tasks.md        — Implementation tasks
```

Changes are archived to `openspec/specs/` on completion.
