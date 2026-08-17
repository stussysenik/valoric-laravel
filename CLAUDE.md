# CLAUDE.md — The Law (Valoric Laravel Edition)

> What must be true. This document is the contract between builder and product. Violations are defects, not suggestions.

---

## 1. The Product Axiom

**Valoric generates Laravel applications.** Not snippets. Not boilerplate. Complete, runnable Laravel + Inertia.js codebases from schema or natural language.

The claim, stated so it can be falsified: a user describes an app (schema or prompt) and receives a working Laravel project that runs with `composer install && php artisan serve`. If the generated code does not run, the claim is falsified.

---

## 2. The Platform Axiom

**Laravel IS the platform.** We do not fight it. We do not wrap it. We do not build frameworks on top of it.

- Eloquent is the ORM. No Doctrine, no raw repositories.
- Blade is the server template. Inertia pages are the client components. No GraphQL layer between them.
- Laravel Queues handle async work. No external job systems.
- Laravel Auth handles identity. No custom JWT implementation.
- Laravel Storage handles files. No custom S3 wrapper.
- Laravel Broadcasting handles real-time. No custom WebSocket server.

When in doubt, use what Laravel ships. If Laravel has it, we use it.

---

## 3. The Architectural Laws

### SRP (Single Responsibility)

If a change requires adding a flag/boolean to an existing function, STOP. Extract the new behavior into a composed wrapper or a distinct function. Methods should do one thing.

### KISS (Keep It Simple)

If the implementation requires a new Design Pattern (Factory, Visitor) that isn't already heavily used in the project, it is rejected. Use native language features — closures, pipelines, match expressions.

### DRY via Tooling

Do not trust yourself to spot duplication. Mechanical proof > intuition. Refactor to shared Services, Traits (sparingly), or Actions.

### Immutability

State is immutable. Value objects (IR, Build artifacts) are read-only DTOs. Eloquent models are the only mutable things, and mutations go through dedicated methods, not arbitrary property assignment.

---

## 4. The Service Layer Pattern

All business logic lives in `app/Services/`. Controllers are thin: they accept input, call a service, return a response.

```php
// CORRECT: Thin controller
class GenerationController extends Controller
{
    public function store(StoreGenerationRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('create', [Generation::class, $project]);

        $generation = app(Generator::class)->dispatch(
            $project,
            $request->validated('prompt'),
            $request->user()
        );

        return redirect()->route('generations.show', [$project, $generation])
            ->with('status', 'Generation started.');
    }
}

// WRONG: Business logic in controller
class GenerationController extends Controller
{
    public function store(Request $request, Project $project): RedirectResponse
    {
        $prompt = $request->input('prompt');
        $context = $project->sources()->latest()->first()?->content ?? '';
        $fullPrompt = $prompt . "\n\nContext: " . $context;
        // ... 30 more lines of API calls
    }
}
```

---

## 5. The Queue Law

Long-running work is queued. Always. No exceptions for "it's fast enough."

- Generation jobs → `RunGeneration` job on `generations` queue
- Build exports → `ExportBuild` job on `builds` queue
- Credit deductions → synchronous (user is waiting)

```php
// CORRECT: Dispatch to queue
RunGeneration::dispatch($generation);

// WRONG: Synchronous execution in HTTP
app(Generator::class)->generate($generation);
```

---

## 6. The Authorization Law

Authorization is in `app/Policies/`. No inline checks.

```php
// CORRECT: Policy
$this->authorize('view', $project);

// WRONG: Inline check
if ($project->user_id !== auth()->id()) abort(403);
```

---

## 7. The Immutability Law (Builds)

A Build is immutable. Once created, it never changes. No `update()` on builds. No mutating build code after creation. If something is wrong, create a new Build.

```php
// CORRECT: New build on revision
$project->builds()->create([...]);

// WRONG: Mutating existing build
$build->update(['code' => $newCode]);
```

---

## 8. The Credit Law

Credits are deducted atomically. Never decrement without checking balance. Never allow negative credits.

```php
// CORRECT: Atomic check-and-deduct
DB::transaction(function () use ($user, $cost) {
    $user->refresh();
    if ($user->credits_remaining < $cost) {
        throw new InsufficientCreditsException();
    }
    $user->decrement('credits_remaining', $cost);
});

// WRONG: Race-condition prone
if ($user->credits_remaining >= $cost) {
    $user->decrement('credits_remaining', $cost);
}
```

---

## 9. The Inertia Contract

Frontend is React via Inertia.js. The contract:

- Controllers return `Inertia::render('Page/Path', [...])` — never JSON for page loads.
- Props are wrapped in Resources (`ProjectResource::make($project)`).
- Forms use `useForm()` hook from Inertia.
- Visits use `router.visit()` or `<Link href="">`.
- No REST API for page data. No GraphQL. No custom fetch layer for Inertia pages.

---

## 10. The Token Law (CSS)

Every pixel paints `UI = f(theme, document)`. A hex literal or px literal in CSS/Tailwind is a defect.

```tsx
// CORRECT
<div className="bg-surface text-text p-4 rounded-card">

// WRONG
<div className="bg-[#17171C] text-[13px] p-[16px]">
```

---

## 11. The Testing Law

Every feature has tests. Pest for PHP. Vitest for TS/React.

```php
// Every Service method has a test
it('generates migrations from SQL DDL', function () {
    $pipeline = Pipeline::whereName('sql-to-migration')->first();
    $source = Source::factory()->make(['content' => 'CREATE TABLE posts (id INT);']);

    $result = app(Compiler::class)->compile($pipeline, $source);

    expect($result->code)->toContain('Schema::create');
});
```

Gates are green before merge: `pest` + `npm run lint` + `npm run typecheck`.

---

## 12. The Refusal Law

When refusing a request (rate limit, insufficient credits, invalid schema), the refusal must name the rule and the remedy.

```php
// CORRECT: Named refusal
throw new InsufficientCreditsException(
    message: 'You need 5 credits for a full-stack generation. You have 2 remaining.',
    remedy: 'Purchase a credit pack or upgrade to Pro for 500 credits/mo.',
);

// WRONG: Generic error
abort(400, 'Error');
```

---

## 13. What Must Never Happen

1. **Never commit secrets.** `.env` is `.gitignore`d. API keys in config/services.php only.
2. **Never run generations synchronously.** Always queue.
3. **Never mutate a Build.** Immutable.
4. **Never bypass Eloquent** for raw queries in controllers.
5. **Never use `dd()` in production code.** Log instead.
6. **Never add a composer package** without approval (boundary rule).
7. **Never use `mixed` type** unless interfacing with untyped external data.
8. **Never use `any` in TypeScript** unless interfacing with untyped external data.

---

## 14. Verification

Before any commit:

```bash
./vendor/bin/pest          # PHP tests pass
npm run lint               # ESLint clean
npm run typecheck          # TypeScript clean
```

Gates are green before merge. No exceptions.

---

## 15. Git Protocol

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`
- Branch from `main`, PR back to `main`.
- PR title matches the spec section it implements.
- Squash merge. Clean history.
- No direct commits to `main`.
- Semantic release for versioning.

---

## 16. OpenSpec Protocol

Every non-trivial change starts as an OpenSpec change proposal in `openspec/changes/`. The change progresses through: `proposal.md` → `spec.md` → `design.md` (if UI) → `tasks.md` → implementation → archive to `openspec/specs/`.

A change without a proposal is a change without permission.

---

*This is the law. It is not aspirational. It is what must be true of every commit, every PR, every release.*
