<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Generation;
use App\Models\Project;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;
use RuntimeException;

class CerebrasService
{
    private string $apiKey;

    private string $baseUrl;

    private string $defaultModel;

    public function __construct()
    {
        $this->apiKey = config('services.cerebras.api_key');
        $this->baseUrl = rtrim(config('services.cerebras.base_url', 'https://api.cerebras.ai/v1'), '/');
        $this->defaultModel = config('services.cerebras.model', 'llama3.1-8b');

        if (empty($this->apiKey)) {
            throw new RuntimeException('CEREBRAS_API_KEY is not configured.');
        }
    }

    /**
     * Generate a completion with streaming. Calls $onToken for each chunk received.
     *
     * @param  callable(string): void  $onToken
     * @param  callable(string): void  $onComplete
     * @param  callable(string): void  $onError
     */
    public function stream(
        string $prompt,
        callable $onToken,
        callable $onComplete,
        callable $onError,
        ?string $model = null,
        ?Project $project = null,
    ): void {
        $model = $model ?? $this->defaultModel;
        $fullResponse = '';
        $tokensUsed = 0;

        $generation = null;
        if ($project) {
            $generation = Generation::create([
                'project_id' => $project->id,
                'prompt' => substr($prompt, 0, 1000),
                'model' => $model,
                'status' => \App\Enums\GenerationStatus::Processing,
            ]);
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => "Bearer {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->timeout(120)
                ->withOptions([
                    'stream' => true,
                ])
                ->post("{$this->baseUrl}/chat/completions", [
                    'model' => $model,
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are an expert Laravel developer. Generate clean, production-ready PHP code. Only output code — no explanations, no markdown fences unless they are part of the code itself.',
                        ],
                        [
                            'role' => 'user',
                            'content' => $prompt,
                        ],
                    ],
                    'stream' => true,
                    'max_tokens' => 4096,
                    'temperature' => 0.7,
                ]);

            if ($response->failed()) {
                $errorBody = $response->body();
                Log::error('Cerebras API error', [
                    'status' => $response->status(),
                    'body' => $errorBody,
                ]);
                $onError("API error ({$response->status()}): {$errorBody}");
                if ($generation) {
                    $generation->update([
                        'status' => \App\Enums\GenerationStatus::Failed,
                        'error_message' => "API error: {$response->status()}",
                    ]);
                }
                return;
            }

            $body = $response->getBody();
            $buffer = '';

            while (!$body->eof()) {
                $buffer .= $body->read(1024);
                $lines = explode("\n", $buffer);
                $buffer = array_pop($lines);

                foreach ($lines as $line) {
                    $line = trim($line);
                    if ($line === '' || !str_starts_with($line, 'data: ')) {
                        continue;
                    }

                    $data = substr($line, 6);
                    if ($data === '[DONE]') {
                        break 2;
                    }

                    $json = json_decode($data, true);
                    if (isset($json['choices'][0]['delta']['content'])) {
                        $token = $json['choices'][0]['delta']['content'];
                        $fullResponse .= $token;
                        $tokensUsed++;
                        $onToken($token);
                    }
                }
            }

            if ($generation) {
                $generation->update([
                    'tokens_used' => $tokensUsed,
                    'status' => \App\Enums\GenerationStatus::Completed,
                    'completed_at' => now(),
                ]);
            }

            $onComplete($fullResponse);
        } catch (\Exception $e) {
            Log::error('Cerebras streaming error', [
                'message' => $e->getMessage(),
            ]);

            if ($generation) {
                $generation->update([
                    'status' => \App\Enums\GenerationStatus::Failed,
                    'error_message' => substr($e->getMessage(), 0, 500),
                ]);
            }

            $onError($e->getMessage());
        }
    }

    /**
     * Non-streaming completion. Returns the full response string.
     */
    public function complete(string $prompt, ?string $model = null): string
    {
        $model = $model ?? $this->defaultModel;

        $response = Http::withHeaders([
            'Authorization' => "Bearer {$this->apiKey}",
            'Content-Type' => 'application/json',
        ])->timeout(120)
            ->post("{$this->baseUrl}/chat/completions", [
                'model' => $model,
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are an expert Laravel developer. Generate clean, production-ready PHP code. Only output code — no explanations, no markdown fences unless they are part of the code itself.',
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt,
                    ],
                ],
                'max_tokens' => 4096,
                'temperature' => 0.7,
            ]);

        if ($response->failed()) {
            throw new RuntimeException("Cerebras API error: {$response->status()} — {$response->body()}");
        }

        return $response->json('choices.0.message.content', '');
    }
}
