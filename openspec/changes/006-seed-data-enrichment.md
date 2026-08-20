# Change 006 — Seed Data & Factory Enrichment

## Status: IMPLEMENTED
## Date: 2026-08-18

## Problem
Factories were thin — `SourceFactory` always generated trivial `CREATE TABLE example (id INT)`.
Project names were random words like "consequatur et et". Demo content didn't showcase
the product's real capability.

## Solution
Enriched both factories with realistic, varied content:

### SourceFactory
- Now generates 3 source types: `sql-ddl`, `prisma`, `json-schema`
- SQL: realistic table definitions with common column types
- Prisma: proper model syntax with `@id`, `@default`, `@updatedAt`
- JSON Schema: valid schema objects with properties and required fields
- Varied table names: users, posts, products, orders, categories, comments

### ProjectFactory
- Realistic project names: "E-Commerce Platform", "SaaS Dashboard", "Blog Engine", etc.
- Realistic descriptions via `fake()->sentence(8)`
- Weighted status distribution (more `active` than `draft` or `archived`)

## Files Changed
- `database/factories/SourceFactory.php` — REWRITTEN, type-aware content generation
- `database/factories/ProjectFactory.php` — UPDATED, realistic names + weighted status

## Verification
```bash
php artisan tinker --execute="
\$s = \Database\Factories\SourceFactory::new()->make(['type' => 'prisma']);
echo \$s->content;
# → model User { id Int @id @default(autoincrement()) name String ... }
"

php artisan tinker --execute="
\$p = \Database\Factories\ProjectFactory::new()->make();
echo \$p->name;
# → "SaaS Dashboard" (or similar from realistic pool)
"
```

## Acceptance Criteria Met
- [x] Prisma factory output is valid Prisma syntax
- [x] SQL factory output contains real CREATE TABLE
- [x] JSON Schema factory output is valid JSON
- [x] Project names are recognizable, professional
- [x] `db:seed` produces 2+ projects with compilable sources
