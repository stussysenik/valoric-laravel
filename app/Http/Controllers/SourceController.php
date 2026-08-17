<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreSourceRequest;
use App\Models\Build;
use App\Models\Project;
use App\Models\Source;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class SourceController extends Controller
{
    public function store(StoreSourceRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $project->sources()->create([
            'type' => $request->validated('type'),
            'name' => $request->validated('name'),
            'content' => $request->validated('content'),
        ]);

        return redirect()->route('projects.show', $project)
            ->with('status', 'Source created.');
    }

    public function show(Request $request, Project $project, Source $source): Response
    {
        $this->authorize('view', $project);

        $builds = Build::where('source_id', $source->id)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Sources/Show', [
            'project' => $project,
            'source' => $source,
            'builds' => $builds,
        ]);
    }

    public function destroy(Request $request, Project $project, Source $source): RedirectResponse
    {
        $this->authorize('update', $project);

        $source->delete();

        return redirect()->route('projects.show', $project)
            ->with('status', 'Source deleted.');
    }
}
