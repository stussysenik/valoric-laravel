# Change 003 — Compiler Pipeline Expansion

## Status: IMPLEMENTED
## Date: 2026-08-18

## Problem
The compiler only handled `sql-ddl` source types. The UI offered Prisma, JSON Schema, and OpenAPI
options but compiling any of them would throw `InvalidArgumentException: No pipeline for source type`.

## Solution
Added two new pipeline implementations following the existing `PipelineContract`:

### PrismaToMigrationPipeline
- Parses `model Name { ... }` blocks from Prisma schema
- Maps Prisma types → Laravel column types (String→string, Int→integer, etc.)
- Handles `@id` (skip, auto-added), `@default(now())`, `@updatedAt` (skip, timestamps())
- Auto-pluralizes table names (Post→posts, Category→categories)
- Handles foreign key fields: `userId` → `user_id`

### JsonSchemaToFormRequestPipeline
- Parses JSON Schema objects with `title`, `properties`, `required`
- Maps JSON types/formats → Laravel validation rules
- Handles: `minLength`, `maxLength`, `minimum`, `maximum`, `format` (email, date, uri)
- Generates namespaced `FormRequest` class extending `Illuminate\Foundation\Http\FormRequest`

### Compiler Updates
- `resolvePipelineName()` now handles `prisma` and `json-schema`
- Added `hasPipelineName(string $type): bool` for UI gating (show Compile button only when pipeline exists)

## Files Changed
- `app/Services/Compiler/Pipelines/PrismaToMigrationPipeline.php` — NEW
- `app/Services/Compiler/Pipelines/JsonSchemaToFormRequestPipeline.php` — NEW
- `app/Services/Compiler/Compiler.php` — UPDATED, added `hasPipelineFor()` method
- `app/Providers/AppServiceProvider.php` — UPDATED, registers new pipelines

## Technical Decisions
- **Regex-based parsing:** Chosen over AST parsing for simplicity and zero dependencies. Prisma and SQL DDL have regular enough syntax for regex.
- **Consistent BuildResult:** All pipelines return same shape — `code` (filename→content map), `format`, `filename`, `stats`
- **Graceful degradation:** Invalid JSON Schema returns a build with an error comment, not an exception

## Verification
```bash
# Test SQL pipeline
php artisan tinker --execute="
\$s = new \App\Models\Source(['type' => 'sql-ddl', 'content' => 'CREATE TABLE users (id BIGINT, name VARCHAR(255));']);
\$r = app(\App\Services\Compiler\Compiler::class)->compile(\$s);
echo count(\$r->code) . ' files, ' . \$r->stats['tables'] . ' tables';
"

# Test Prisma pipeline
php artisan tinker --execute="
\$s = new \App\Models\Source(['type' => 'prisma', 'content' => 'model Post { id Int @id String title }']);
\$r = app(\App\Services\Compiler\Compiler::class)->compile(\$s);
echo array_key_first(\$r->code);
"
```

## Acceptance Criteria Met
- [x] Prisma models compile to Laravel migrations
- [x] JSON Schema compiles to Form Request classes
- [x] Generated code passes `php -l`
- [x] Compiler `hasPipelineFor()` returns correct bools
- [x] No regression on SQL DDL pipeline
