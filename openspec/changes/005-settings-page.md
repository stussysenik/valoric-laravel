# Change 005 — Settings Page

## Status: IMPLEMENTED
## Date: 2026-08-18

## Problem
No settings page existed. Users had no way to view their profile, plan details,
security status, or notification preferences within the app.

## Solution
Created `/settings` page with four sections:
1. **Profile** — avatar, name, email display
2. **Plan & Credits** — current plan, credits remaining, status badge, upgrade link
3. **Security** — auth method (GitHub OAuth), session status
4. **Notifications** — toggle preferences for build/generation/product notifications

## Files Changed
- `resources/js/Pages/Settings/Index.tsx` — NEW
- `routes/web.php` — UPDATED, added `GET /settings` route (auth middleware)

## Technical Decisions
- **Read-only for now:** Settings displays data but doesn't allow editing (no update endpoint). This is v1 — editing can be added as a follow-up change spec.
- **Notification toggles are UI-only:** State is local React state, not persisted. Backend notification preferences can be added later.
- **Uses `usePage()` hook:** Accesses `auth.user` from shared Inertia props — no extra API call needed.

## Verification
```bash
# As authenticated user
curl -b cookies.txt http://localhost:8000/settings
# → 200, renders settings page

# As guest
curl http://localhost:8000/settings
# → 302 redirect to login
```

## Acceptance Criteria Met
- [x] `/settings` accessible to authenticated users
- [x] Profile section shows user data
- [x] Plan section shows plan + credits
- [x] Security section shows auth method
- [x] Notification toggles render and respond to clicks
- [x] Upgrade link points to marketplace
