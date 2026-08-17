# Design: Real-time Progress

> Design decisions for the Real-time Progress change.

---

## 1. Event Classes

```php
// app/Events/GenerationStatusUpdated.php
class GenerationStatusUpdated implements ShouldBroadcast
{
    public function __construct(
        public Generation $generation,
    ) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel("user.{$this->generation->project->user_id}")];
    }

    public function broadcastWith(): array
    {
        return [
            'generation_id' => $this->generation->id,
            'status' => $this->generation->status,
            'updated_at' => now()->toISOString(),
        ];
    }
}

// app/Events/GenerationCompleted.php
class GenerationCompleted implements ShouldBroadcast
{
    public function __construct(
        public Generation $generation,
        public Build $build,
    ) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel("user.{$this->generation->project->user_id}")];
    }

    public function broadcastWith(): array
    {
        return [
            'generation_id' => $this->generation->id,
            'build_id' => $this->build->id,
            'build_url' => route('builds.show', [$this->generation->project, $this->build]),
        ];
    }
}

// app/Events/GenerationFailed.php
class GenerationFailed implements ShouldBroadcast
{
    public function __construct(
        public Generation $generation,
        public string $errorMessage,
    ) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel("user.{$this->generation->project->user_id}")];
    }

    public function broadcastWith(): array
    {
        return [
            'generation_id' => $this->generation->id,
            'error' => $this->errorMessage,
        ];
    }
}
```

## 2. Channel Authorization

```php
// routes/channels.php
Broadcast::channel('user.{userId}', function (User $user, int $userId) {
    return $user->id === $userId;
});
```

## 3. Broadcasting from Jobs

```php
// In RunGeneration job:
GenerationStatusUpdated::dispatch($generation);

// On success:
GenerationCompleted::dispatch($generation, $build);

// On failure:
GenerationFailed::dispatch($generation, $errorMessage);
```

## 4. Frontend Echo Setup

```tsx
// resources/js/lib/echo.ts
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const echo = new Echo({
  broadcaster: 'reverb',
  key: import.meta.env.VITE_REVERB_APP_KEY,
  wsHost: import.meta.env.VITE_REVERB_HOST,
  wsPort: import.meta.env.VITE_REVERB_PORT,
  wssPort: import.meta.env.VITE_REVERB_PORT,
  forceTLS: import.meta.env.VITE_REVERB_SCHEME === 'https',
  enabledTransports: ['ws', 'wss'],
});

export default echo;
```

## 5. Progress Indicator Component

```tsx
// resources/js/Components/Generations/ProgressIndicator.tsx
export default function ProgressIndicator({ status, error }: Props) {
  const config = {
    pending: { icon: Spinner, label: 'Queued...', color: 'text-faint' },
    processing: { icon: Loader, label: 'Generating...', color: 'text-accent' },
    completed: { icon: Check, label: 'Complete', color: 'text-accent' },
    failed: { icon: X, label: 'Failed', color: 'text-danger' },
  } as const;

  const { icon: Icon, label, color } = config[status];

  return (
    <div className={`flex items-center gap-2 ${color}`}>
      <Icon className="h-4 w-4 animate-spin" />
      <span className="text-label">{label}</span>
    </div>
  );
}
```

## 6. Generation Page Listener

```tsx
// In Generations/Show.tsx
useEffect(() => {
  const channel = echo.private(`user.${auth.user.id}`);

  channel.listen('GenerationStatusUpdated', (e: any) => {
    if (e.generation_id === generation.id) {
      setGeneration(prev => ({ ...prev, status: e.status }));
    }
  });

  channel.listen('GenerationCompleted', (e: any) => {
    if (e.generation_id === generation.id) {
      router.visit(e.build_url);
    }
  });

  channel.listen('GenerationFailed', (e: any) => {
    if (e.generation_id === generation.id) {
      setError(e.error);
    }
  });

  return () => channel.stopListening('.GenerationStatusUpdated');
}, [generation.id]);
```
