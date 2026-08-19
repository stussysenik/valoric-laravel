<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\ActivityLogger;
use App\Services\CerebrasService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class GenerationController extends Controller
{
    public function __construct(
        private readonly CerebrasService $cerebras,
    ) {}

    /**
     * Stream AI generation via Server-Sent Events.
     * Works with or without authentication (public demo mode).
     */
    public function store(Request $request): StreamedResponse
    {
        $validated = $request->validate([
            'prompt' => ['required', 'string', 'min:3', 'max:10000'],
            'model' => ['nullable', 'string', 'max:100'],
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
        ]);

        $project = null;
        if (! empty($validated['project_id']) && auth()->check()) {
            $project = Project::findOrFail($validated['project_id']);
            $this->authorize('update', $project);
        }

        $prompt = $validated['prompt'];
        $model = $validated['model'] ?? null;

        ActivityLogger::log('generation.started', 'AI generation started', $project, [
            'prompt_preview' => substr($prompt, 0, 120),
            'model' => $model,
        ]);

        $startedAt = now();

        return new StreamedResponse(function () use ($prompt, $model, $project, $startedAt) {
            // Disable all output buffering for SSE
            while (ob_get_level() > 0) {
                ob_end_clean();
            }

            if (function_exists('apache_setenv')) {
                apache_setenv('no-gzip', '1');
            }

            ini_set('zlib.output_compression', '0');
            ini_set('output_buffering', 'off');
            ini_set('implicit_flush', '1');

            header('Content-Type: text/event-stream');
            header('Cache-Control: no-cache, no-transform');
            header('X-Accel-Buffering: no');
            header('Connection: keep-alive');

            // Send immediate flush to establish the stream
            echo 'data: '.json_encode(['status' => 'streaming'])."\n\n";
            if (ob_get_level() > 0) {
                ob_flush();
            }
            flush();

            $this->cerebras->stream(
                prompt: $prompt,
                onToken: function (string $token) {
                    echo 'data: '.json_encode(['content' => $token])."\n\n";
                    if (ob_get_level() > 0) {
                        ob_flush();
                    }
                    flush();
                },
                onComplete: function (string $fullResponse) use ($project, $startedAt) {
                    ActivityLogger::log('generation.completed', 'AI generation completed', $project, [
                        'length' => strlen($fullResponse),
                        'duration_ms' => $startedAt->diffInMilliseconds(now()),
                    ]);

                    echo 'data: '.json_encode([
                        'status' => 'completed',
                        'length' => strlen($fullResponse),
                    ])."\n\n";
                    if (ob_get_level() > 0) {
                        ob_flush();
                    }
                    flush();
                },
                onError: function (string $error) use ($project, $startedAt) {
                    ActivityLogger::log('generation.failed', 'AI generation failed', $project, [
                        'error' => substr($error, 0, 200),
                        'duration_ms' => $startedAt->diffInMilliseconds(now()),
                    ]);

                    echo 'data: '.json_encode(['error' => $error])."\n\n";
                    if (ob_get_level() > 0) {
                        ob_flush();
                    }
                    flush();
                },
                model: $model,
                project: $project,
            );
        }, 200);
    }
}
