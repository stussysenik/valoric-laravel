<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\SourceType;
use App\Models\Source;
use App\Services\Compiler\Compiler;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use InvalidArgumentException;

final class CompileController extends Controller
{
    public function __construct(private readonly Compiler $compiler) {}

    /**
     * Stateless schema compile — paste or drop a schema, get code back.
     * No auth, no DB write. Powers the drag-and-drop demo flow.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'content' => ['required', 'string', 'min:10', 'max:50000'],
            'type' => ['nullable', 'string', 'in:sql-ddl,prisma,json-schema'],
            'filename' => ['nullable', 'string', 'max:255'],
        ]);

        $content = $validated['content'];
        $type = $validated['type'] ?? $this->detectType($validated['filename'] ?? '', $content);

        $source = new Source([
            'name' => $validated['filename'] ?? 'dropped-schema',
            'content' => $content,
        ]);
        $source->type = SourceType::from($type);

        try {
            $result = $this->compiler->compile($source);
        } catch (InvalidArgumentException $e) {
            Log::channel('compiler')->warning('Compile failed: '.$e->getMessage(), [
                'source_type' => $type,
                'filename' => $source->name,
            ]);

            return response()->json(['error' => $e->getMessage()], 422);
        }

        Log::channel('compiler')->info('Schema compiled via drop/paste', [
            'source_type' => $type,
            'filename' => $result->filename,
            'files' => $result->stats['files'] ?? 1,
        ]);

        return response()->json($result->toArray());
    }

    /**
     * Best-effort type detection from filename extension or content.
     */
    private function detectType(string $filename, string $content): string
    {
        $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

        return match ($ext) {
            'sql' => 'sql-ddl',
            'prisma' => 'prisma',
            'json' => 'json-schema',
            default => $this->detectFromContent($content),
        };
    }

    private function detectFromContent(string $content): string
    {
        $head = Str::lower(substr(trim($content), 0, 200));

        if (str_contains($head, 'create table')) {
            return 'sql-ddl';
        }
        if (str_contains($head, 'model ') || str_contains($head, 'datasource')) {
            return 'prisma';
        }
        if (str_contains($head, '$schema') || str_contains($head, '"type"')) {
            return 'json-schema';
        }

        return 'sql-ddl';
    }
}
