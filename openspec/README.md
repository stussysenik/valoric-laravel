# Valoric OpenSpec

> Structured specification and change documentation for the Valoric platform.

## Structure

```
openspec/
├── SPEC.md              — Master capability spec (requirements + scenarios)
├── README.md            — This file
└── changes/
    ├── 001-ai-generation-streaming.md
    ├── 002-light-theme-system.md
    ├── 003-compiler-expansion.md
    ├── 004-data-validation-layer.md
    ├── 005-settings-page.md
    └── 006-seed-data-enrichment.md
```

## How to Read

**`SPEC.md`** — The source of truth. Each capability has:
- **REQ-ID** — Unique identifier (e.g., `REQ-GEN-01`)
- **Requirements** — What must be true
- **Scenarios** — Concrete user/system interactions
- **Acceptance** — Checklist verified at implementation time

**`changes/`** — One file per implemented change. Each documents:
- **Problem** — What was broken or missing
- **Solution** — What was built
- **Files Changed** — Exact file paths and change types
- **Technical Decisions** — Why approach X over Y
- **Verification** — How to test it works

## Capability Index

| REQ-ID | Capability | Status | Change |
|--------|-----------|--------|--------|
| REQ-GEN-01 | AI Generation Streaming | ✅ Done | 001 |
| REQ-THEME-01 | Light Theme System | ✅ Done | 002 |
| REQ-COMP-01 | Multi-Source Compilation | ✅ Done | 003 |
| REQ-DATA-01 | Source Content Validation | ✅ Done | 004 |
| REQ-DATA-02 | Build Output Validation | ✅ Done | 004 |
| REQ-DATA-03 | Dashboard Health Display | ✅ Done | 004 |
| REQ-SET-01 | User Settings UI | ✅ Done | 005 |
| REQ-SEED-01 | Realistic Demo Data | ✅ Done | 006 |

## Adding New Specs

When implementing a new feature:
1. Add the capability + requirements to `SPEC.md`
2. Create `changes/NNN-feature-name.md` documenting the implementation
3. Update the capability index table above

## Verification Status (2026-08-18)

- `npm run build` → ✓ Clean
- `php artisan migrate:fresh --seed` → ✓ Success
- `php artisan route:list` → ✓ 28 routes registered
- All acceptance checkboxes in SPEC.md → ✓ Checked
