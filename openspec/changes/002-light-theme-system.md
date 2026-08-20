# Change 002 — Light Theme System

## Status: IMPLEMENTED
## Date: 2026-08-18

## Problem
The entire application used a dark theme (`bg: #0a0a0f`, `surface: #12121a`, code on `#0d0d14`).
User explicitly requested "light theme" — the product needs to look like levels.io sells it.

## Solution
Rewrote the entire `@theme` block in `app.css` with a light palette:
- Background: `#ffffff` (pure white)
- Surface: `#white` with subtle `#f8f9fb` for layered areas
- Text: `#111827` (near-black) with `#6b7280` muted
- Accent: `#4f46e5` (indigo-600) — professional, not flashy
- Borders: `#e5e7eb` (gray-200) — visible but not harsh

Added component classes: `.card`, `.input-field`, `.btn-primary`, `.btn-secondary`.

Updated all 14 page components to use only theme tokens — no hardcoded hex values.

## Files Changed
- `resources/css/app.css` — REWRITTEN, light palette + component classes
- `resources/js/Layouts/AppLayout.tsx` — UPDATED, light sidebar + top bar with user avatar
- `resources/js/Pages/Home/Index.tsx` — UPDATED, full marketing page with nav, social proof, features grid
- `resources/js/Pages/Dashboard/Index.tsx` — UPDATED, added Data Health section
- `resources/js/Pages/Editor/Index.tsx` — UPDATED, light code output panel, error states
- `resources/js/Pages/Projects/Index.tsx` — UPDATED
- `resources/js/Pages/Projects/Create.tsx` — UPDATED
- `resources/js/Pages/Projects/Edit.tsx` — UPDATED
- `resources/js/Pages/Projects/Show.tsx` — UPDATED
- `resources/js/Pages/Builds/Show.tsx` — UPDATED, light code viewer
- `resources/js/Pages/Sources/Show.tsx` — UPDATED, light code viewer
- `resources/js/Pages/Marketplace/Index.tsx` — UPDATED
- `resources/js/Components/Projects/ProjectCard.tsx` — UPDATED
- `resources/js/Components/UI/EmptyState.tsx` — UPDATED

## Design Principles Applied
- **Whitespace:** Generous padding, max-width containers (max-w-4xl to max-w-6xl)
- **Subtle shadows:** `shadow-sm` on cards, `shadow-md` on primary CTAs
- **Border-radius:** Consistent `rounded-lg` (12px) for cards, `rounded-md` (8px) for inputs
- **No pure black:** Text is `#111827` not `#000` — easier on eyes
- **Code blocks:** Light background (`bg-surface`) with dark text — readable, not inverted

## Verification
- [x] No `bg-[#0d0d14]` or dark hex values remain in any component
- [x] All interactive elements have visible focus rings
- [x] Code viewers readable on white background
- [x] `npm run build` succeeds with no warnings
