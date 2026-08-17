# Design: API & Integrations

> Design decisions for the API & Integrations change.

---

## 1. API Architecture

```
api.php routes (prefix: /api/v1, middleware: api.token)
    → API Controllers (extend base ApiController)
        → Services (shared with web controllers)
            → Resources (API-specific JsonResource classes)
```

## 2. API Key Model

```php
// app/Models/ApiKey.php
class ApiKey extends Model
{
    protected $fillable = ['user_id', 'name', 'prefix', 'last_used_at'];

    // Token is hashed (like Laravel Sanctum)
    public function checkToken(string $plainToken): bool
    {
        return Hash::check($plainToken, $this->token_hash);
    }
}
```

## 3. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/projects` | List user's projects |
| POST | `/api/v1/projects` | Create a project |
| GET | `/api/v1/projects/{id}` | Get project details |
| POST | `/api/v1/projects/{id}/sources` | Create a source |
| POST | `/api/v1/projects/{id}/generations` | Trigger AI generation |
| GET | `/api/v1/generations/{id}` | Get generation status |
| GET | `/api/v1/builds/{id}` | Get build details |
| GET | `/api/v1/builds/{id}/download` | Get download URL |
| POST | `/api/v1/pipelines/{id}/compile` | Run deterministic pipeline |

## 4. Rate Limiting

```php
// app/Http/Kernel.php or RouteServiceProvider
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(100)->by($request->user()->id);
});
```

## 5. GitHub App

```
GitHub Push Event → Webhook controller
    → Parse commit for .valoric/ schema changes
    → Find linked Valoric project (by repo URL)
    → Create Source from schema content
    → Trigger generation
    → Post result as commit comment via GitHub API
```

## 6. Webhook System

```php
// app/Services/Integration/WebhookService.php
class WebhookService
{
    public function dispatch(string $event, array $payload): void
    {
        $webhooks = Webhook::where('user_id', $payload['user_id'])
            ->where('active', true)
            ->get();

        foreach ($webhooks as $webhook) {
            WebhookDispatch::dispatch($webhook, $event, $payload);
        }
    }

    public function signature(string $payload, string $secret): string
    {
        return hash_hmac('sha256', $payload, $secret);
    }
}
```

## 7. CLI Tool

The CLI is a standalone Node.js package (`@valoric/cli`) that wraps the API:

```bash
# Install
npm install -g @valoric/cli

# Authenticate
valoric login

# Generate from schema
valoric generate schema.prisma --pipeline prisma-to-model

# Watch for changes
valoric watch

# Download latest build
valoric download
```

## 8. API Resources

```php
// app/Http/Resources/Api/GenerationResource.php
class GenerationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'prompt' => $this->prompt,
            'tokens_used' => $this->tokens_used,
            'build_url' => $this->build ? route('api.v1.builds.show', $this->build) : null,
            'created_at' => $this->created_at,
            'completed_at' => $this->completed_at,
        ];
    }
}
```

## 9. Database Tables

```sql
-- api_keys
api_keys: id, user_id, name, prefix (visible), token_hash,
          last_used_at, created_at

-- webhooks
webhooks: id, user_id, url, secret, events (jsonb),
          active (boolean), last_triggered_at, created_at

-- webhook_deliveries
webhook_deliveries: id, webhook_id, event, payload (jsonb),
                     response_status, response_body, attempts, created_at

-- github_installations
github_installations: id, user_id, installation_id, repository,
                      repository_id, created_at
```
