<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Build;
use App\Models\Project;
use App\Services\Compiler\Compiler;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class BuildController extends Controller
{
    public function __construct(private readonly Compiler $compiler)
    {
    }

    public function store(Request $request, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $source = $project->sources()->findOrFail($request->input('source_id'));

        $result = $this->compiler->compile($source);

        $build = $project->builds()->create([
            'source_id' => $source->id,
            'kind' => 'deterministic',
            'code' => $result->code,
            'format' => $result->format,
            'filename' => $result->filename,
            'stats' => $result->stats,
        ]);

        return redirect()->route('builds.show', [$project, $build])
            ->with('status', 'Build generated.');
    }

    public function show(Request $request, Project $project, Build $build): Response
    {
        $this->authorize('view', $project);

        return Inertia::render('Builds/Show', [
            'project' => $project,
            'build' => $build,
        ]);
    }
}
