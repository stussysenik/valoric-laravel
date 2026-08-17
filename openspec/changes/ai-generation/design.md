# Design: AI Generation

> Design decisions for the AI Generation change.

---

## 1. Service Architecture

```
GenerationController@store
    → Generator::dispatch(prompt, project, user)
        → Credit check (atomic)
        → Generation record created (pending)
        → RunGeneration::dispatch(generation) → generations queue

RunGeneration job (queue)
    → Generator::generate(generation)
        → PromptBuilder::build(prompt, project)
        → Cerebras::generate(prompt) [with OpenAI fallback]
        → OutputValidator::validate(response)
        → On success: Build::create(), generation->complete()
        → On failure: retry with feedback (max 3) or generation->fail()
```

## 2. Cerebras Client

```php
// app/Services/Generation/Cerebras.php
class Cerebras
{
    public function generate(string $prompt, array $context = []): GenerationResult
    {
        $response = Http::withToken(config('services.cerebras.token'))
            ->timeout(30)
            ->post('https://api.cerebras.ai/v1/chat/completions', [
                'model' => config('services.cerebras.model'),
                'messages' => $this->buildMessages($prompt, $context),
                'response_format' => ['type' => 'json_object'],
                'max_tokens' => 16000,
            ]);

        return GenerationResult::fromResponse($response);
    }
}
```

## 3. Prompt Structure

The prompt sent to Cerebras includes:
1. **System message**: Valoric conventions (Laravel 11, strict types, final classes, Inertia.js)
2. **Context**: Existing project sources (truncated to fit budget)
3. **User message**: The user's natural-language request
4. **Output schema**: JSON structure the response must conform to

## 4. Output Schema

```json
{
  "files": [
    {
      "path": "app/Models/Post.php",
      "content": "<?php\n\nnamespace App\Models;\n..."
    }
  ],
  "explanation": "Created a Post model with..."
}
```

## 5. Retry Strategy

| Attempt | Action |
|---|---|
| 1 | Send prompt + context |
| 2 | Send prompt + validation error from attempt 1 |
| 3 | Send prompt + validation error from attempt 2 + simplified instructions |

## 6. Generation Detail Page

The page shows:
- Status badge (pending/processing/completed/failed)
- Prompt (read-only)
- Token usage stats
- Resulting Build (if completed) with code viewer
- Error message (if failed)
- Retry button (if failed)
