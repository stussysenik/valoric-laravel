# OpenSpec Change: Real-time Progress

> Live generation status updates via Laravel Reverb WebSockets.

---

## What

Implement real-time progress tracking for AI generations using Laravel Reverb. When a generation is processing, the user sees live status updates (pending → processing → validating → completed/failed) without polling or page refresh.

## Why

AI generation takes 5-15 seconds. Without real-time feedback, the user stares at a static page and wonders if it's working. Real-time progress transforms the experience from "is it broken?" to "here's what's happening."

## Scope

### In Scope
- Laravel Reverb WebSocket server configuration
- Private channel per user (`private-user.{id}`)
- Events: `GenerationStatusUpdated`, `GenerationCompleted`, `GenerationFailed`
- Broadcast generation status changes from queue jobs
- Frontend Echo listener for real-time updates
- Progress indicator component (status badge + animated indicator)
- Auto-redirect to Build on completion

### Out Scope
- Live token streaming (Phase 2)
- Collaborative editing (Phase 4)
- Presence indicators (who's online) — Phase 4
- Browser notifications — Phase 2

## Success Criteria

- [ ] Generation status updates appear in real-time on the generation detail page
- [ ] User sees pending → processing → completed/failed transitions live
- [ ] On completion, the page auto-redirects to the Build
- [ ] On failure, the error message appears immediately
- [ ] Channels are private (users only see their own generation updates)
- [ ] All tests pass (event broadcasting tests)
