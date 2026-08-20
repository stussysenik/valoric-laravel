# Change 004 — Data Validation & Integrity Layer

## Status: IMPLEMENTED
## Date: 2026-08-18

## Problem
Sources were saved without any content validation — a user could submit empty SQL or malformed JSON,
then get a confusing compile error later. No way to check data health across projects.

## Solution
Three-layer validation approach:

### Layer 1: Form Request Validation (`StoreSourceRequest`)
- Added `withValidator()` hook for type-specific content validation
- SQL: must contain `CREATE TABLE`
- Prisma: must contain `model X {`
- JSON Schema: must be valid JSON object
- Base rules: required, string, min:10, max:50000

### Layer 2: Build Validation (`DataValidationService`)
- `validateBuildPhp(Build)` runs `php -l` on each file in the build
- Temp file created, checked, deleted — no disk leaks
- Returns bool (all files valid)

### Layer 3: Health Dashboard
- `getHealthStats(projectIds[])` aggregates:
  - Total builds (valid count)
  - Total sources
  - Orphaned sources (never compiled)
  - Success rate percentage
- Displayed in Dashboard "Data Health" card

## Files Changed
- `app/Http/Requests/StoreSourceRequest.php` — UPDATED, type-specific content validation
- `app/Services/DataValidationService.php` — NEW, full validation service
- `app/Http/Controllers/DashboardController.php` — UPDATED, injects DataValidationService, passes health stats

## Technical Decisions
- **After-validation hook:** Used `withValidator()->after()` instead of custom rule objects — keeps it inline with Laravel conventions, easy to read
- **php -l for syntax check:** Most reliable way to validate generated PHP without executing it. Trade-off: requires `php` binary in PATH (always true in Laravel environments)
- **Success rate formula:** `(total - orphaned) / total * 100` — simple, intuitive, doesn't require parsing every build file on every page load

## Data Flow
```
User submits source → StoreSourceRequest validates type-specific syntax
                                          ↓
                                  Source saved to DB
                                          ↓
User clicks Compile → Compiler runs pipeline → Build saved
                                          ↓
Dashboard loads → DataValidationService checks health → Stats displayed
```

## Verification
```bash
# Test validation rejects bad SQL
curl -X POST http://localhost:8000/projects/1/sources \
  -H "Content-Type: application/json" \
  -d '{"type":"sql-ddl","name":"bad","content":"SELECT 1"}'
# → 422 with "SQL DDL must contain at least one CREATE TABLE statement"

# Test validation accepts good Prisma
curl -X POST http://localhost:8000/projects/1/sources \
  -H "Content-Type: application/json" \
  -d '{"type":"prisma","name":"good","content":"model User { id Int @id String name }"}'
# → 302 redirect (success)
```

## Acceptance Criteria Met
- [x] Invalid SQL rejected at form level
- [x] Invalid Prisma rejected at form level
- [x] Invalid JSON rejected at form level
- [x] Valid content accepted and saved
- [x] Dashboard shows health stats
- [x] Orphaned sources counted
- [x] Build PHP syntax validated
