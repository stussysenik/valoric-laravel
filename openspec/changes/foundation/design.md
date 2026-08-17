# Design: Foundation Change

> Design decisions for the Foundation change.

---

## 1. Inertia.js Page Structure

Pages map 1:1 with Controllers. The URL structure:

| URL | Page Component | Controller |
|---|---|---|
| `/dashboard` | `Dashboard/Index.tsx` | `DashboardController@index` |
| `/projects` | `Projects/Index.tsx` | `ProjectController@index` |
| `/projects/{project}` | `Projects/Show.tsx` | `ProjectController@show` |
| `/projects/create` | `Projects/Create.tsx` | `ProjectController@create` |
| `/projects/{project}/sources/{source}/builds/{build}` | `Builds/Show.tsx` | `BuildController@show` |

## 2. App Layout

The `AppLayout` component renders:
- Top bar (logo, search, user menu)
- Sidebar (navigation: Dashboard, Projects, Store, Docs)
- Main content slot
- Bottom bar (status, credits, sync indicator — populated as features are added)

## 3. SQL to Migration Pipeline Design

### Parsing Strategy
SQL DDL is parsed using a simple regex-based parser (no AST library needed for v1). It extracts:
- Table name
- Columns (name, type, nullable, default)
- Primary keys
- Indexes

### Type Mapping
SQL types are mapped to Laravel column types:

| SQL Type | Laravel Type |
|---|---|
| `INT` / `INTEGER` | `integer()` |
| `BIGINT` | `bigInteger()` |
| `VARCHAR(n)` | `string('col', n)` |
| `TEXT` | `text()` |
| `BOOLEAN` | `boolean()` |
| `TIMESTAMP` | `timestamp()` |
| `DATE` | `date()` |
| `DECIMAL(p,s)` | `decimal('col', p, s)` |
| `JSON` / `JSONB` | `json()` |

### Output Format
The pipeline emits a single migration file:
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('body');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
```

## 4. State Transitions

```
Project:   draft → active → archived
Generation: pending → processing → completed | failed
Build:     (immutable — no transitions)
Source:    (immutable — no transitions)
Pipeline:  draft → published → deprecated
```

## 5. Build Display

Builds are displayed in a `CodeBlock` component with:
- File tree sidebar (for multi-file builds)
- Syntax-highlighted code (highlight.js or Shiki)
- Copy button
- Download button (Phase 2 — placeholder in Phase 1)

## 6. Empty States

Every empty list renders a designed `EmptyState` component:
- Icon (Lucide)
- Title (e.g., "No projects yet")
- Description (e.g., "Create your first project to start generating Laravel apps")
- Primary action button
