# Tasks: Real-time Progress

> Implementation tasks for the Real-time Progress change.

---

## Task 1: Reverb Setup
- **Acceptance**: Laravel Reverb starts and accepts connections
- **Verify**: `php artisan reverb:start` runs without errors
- **Files**: `config/reverb.php`, `.env.example`

### Sub-tasks:
- [ ] Install Laravel Reverb: `composer require laravel/reverb`
- [ ] Publish Reverb config: `php artisan reverb:install`
- [ ] Configure Reverb environment variables in `.env.example`
- [ ] Set broadcast driver to `reverb` in `.env.example`

---

## Task 2: Event Classes
- **Acceptance**: Events broadcast to correct private channels
- **Verify**: Test asserts events are broadcast with correct payload
- **Files**: `app/Events/GenerationStatusUpdated.php`, `app/Events/GenerationCompleted.php`, `app/Events/GenerationFailed.php`

### Sub-tasks:
- [ ] Create `GenerationStatusUpdated` event (implements ShouldBroadcast)
- [ ] Create `GenerationCompleted` event
- [ ] Create `GenerationFailed` event
- [ ] Add channel authorization in `routes/channels.php`
- [ ] Write broadcasting tests

---

## Task 3: Wire Events into Jobs
- **Acceptance**: RunGeneration job broadcasts status changes
- **Verify**: Test dispatches job and asserts events fired
- **Files**: `app/Jobs/RunGeneration.php`

### Sub-tasks:
- [ ] Dispatch `GenerationStatusUpdated` on status change
- [ ] Dispatch `GenerationCompleted` on success
- [ ] Dispatch `GenerationFailed` on failure
- [ ] Ensure events are dispatched within queue job context

---

## Task 4: Frontend Echo Setup
- **Acceptance**: Frontend connects to Reverb WebSocket
- **Verify**: Connection established in browser dev tools
- **Files**: `resources/js/lib/echo.ts`, `resources/js/app.tsx`

### Sub-tasks:
- [ ] Install laravel-echo and pusher-js: `npm install laravel-echo pusher-js`
- [ ] Create `echo.ts` configuration
- [ ] Bootstrap Echo in `app.tsx`
- [ ] Add Reverb env vars to `.env.example`

---

## Task 5: Progress Indicator Component
- **Acceptance**: Component renders correct state for each status
- **Verify**: Component renders all 4 states correctly
- **Files**: `resources/js/Components/Generations/ProgressIndicator.tsx`

### Sub-tasks:
- [ ] Create `ProgressIndicator` component with status prop
- [ ] Map statuses to icons, labels, and colors
- [ ] Add animation for processing state
- [ ] Style with design tokens

---

## Task 6: Generation Page Integration
- **Acceptance**: Generation detail page updates in real-time
- **Verify**: Status changes appear without page reload
- **Files**: `resources/js/Pages/Generations/Show.tsx`

### Sub-tasks:
- [ ] Add Echo listener for `GenerationStatusUpdated`
- [ ] Add Echo listener for `GenerationCompleted` (redirect to Build)
- [ ] Add Echo listener for `GenerationFailed` (show error)
- [ ] Clean up listeners on unmount
- [ ] Add success toast on completion
