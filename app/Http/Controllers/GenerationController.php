<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\CerebrasService;
use Illuminate\Http\Request;
use Illuminate\Http\StreamedEvent;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GenerationController extends Controller
{
    public function __construct(
        private CerebrasService $cerebras,
    ) {}

    /**
     * Stream AI generation via Server-Sent Events.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'prompt' => 'required|string|max:10000',
            'model' => 'nullable|string|max:100',
            'project_id' => 'nullable|integer|exists:projects,id',
        ]);

        $project = null;
        if (! empty($validated['project_id'])) {
            $project = Project::findOrFail($validated['project_id']);
            $this->authorize('update', $project);
        }

        $prompt = $validated['prompt'];
        $model = $validated['model'] ?? null;

        return new StreamedResponse(function () use ($prompt, $model, $project) {
            // Disable output buffering for streaming
            if (ob_get_level() > 0) {
                ob_end_clean();
            }

            header('Content-Type: text/event-stream');
            header('Cache-Control: no-cache, no-transform');
            header('X-Accel-Buffering: no');
            header('Connection: keep-alive');

            echo "event: ready\ndata: " . json_encode(['status' => 'streaming']) . "\n\n";
            ob_flush();
            flush();

            ($this->cerebras)->stream(
                prompt: $prompt,
                onToken: function (string $token) {
                    echo "event: token\ndata: " . json_encode(['content' => $token]) . "\n\n";
                    ob_flush();
                    flush();
                },
                onComplete: function (string $fullResponse) {
                    echo "event: done\ndata: " . json_encode([
                        'status' => 'completed',
                        'length' => strlen($fullResponse),
                    ]) . "\n\n";
                    ob_flush();
                    flush();
                },
                onError: function (string $error) {
                    echo "event: error\ndata: " . json_encode(['message' => $error]) . "\n\n";
                    ob_flush();
                    flush();
                },
                model: $model,
                project: $project,
            );
        }, 200);
    }
}
