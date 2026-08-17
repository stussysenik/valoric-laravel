<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Build;
use App\Models\Project;
use App\Models\Source;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $projectId = Project::where('user_id', $user->id)->pluck('id');

        $projects = Project::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return Inertia::render('Dashboard/Index', [
            'projects' => $projects,
            'stats' => [
                'total_sources' => Source::whereIn('project_id', $projectId)->count(),
                'total_builds' => Build::whereIn('project_id', $projectId)->count(),
            ],
        ]);
    }
}
