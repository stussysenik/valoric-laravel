# Change 001 — AI Generation Streaming

## Status: IMPLEMENTED
## Date: 2026-08-18
## Author: Agent

## Problem
The Editor page (`/editor`) had a fully-built SSE client in React, but no server endpoint existed.
The `GenerationController` was implemented but unreachable — no route pointed to it.
Users could click "Generate" and get a `404` or network error.

## Solution
1. Registered `POST /api/generate` route in `routes/api.php`
2. Points to `GenerationController@store`
3. Removed named `event:` prefixes from SSE — uses plain `data:` format matching client expectations
4. Added public (no-auth) access for demo users on landing page
5. Added `throttle:30,1` middleware for public, `throttle:60,1` for authenticated

## Files Changed
- `routes/api.php` — NEW, route definition
- `app/Http/Controllers/GenerationController.php` — UPDATED, simplified SSE format, added public access

## Technical Decisions
- **SSE format:** Uses plain `data: {...}\n\n` (not `event: token\ndata: ...`) to match the React `EventSource`-style fetch reader in the Editor
- **Mock fallback:** When Cerebras key is invalid/absent, `CerebrasService@mockStream` generates realistic Laravel code based on prompt keywords
- **Project attachment:** Only logged-in users with project ownership can attach generations; public users get generation but no DB log

## Verification
```bash
curl -N -X POST http://localhost:8000/api/generate \
  -H "Content-Type: application/json" \
  -H "Accept: text/event-stream" \
  -d '{"prompt": "Generate a User model"}'
# → Streams PHP model code, ends with {"status":"completed","length":N}
```

## Acceptance Criteria Met
- [x] Editor "Generate" button works end-to-end
- [x] Tokens stream visibly in the output panel
- [x] Token counter and tok/s display updates in real-time
- [x] Stop button aborts cleanly
- [x] No route conflicts with existing web routes
