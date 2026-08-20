<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Build;
use App\Models\Generation;
use App\Models\Project;
use App\Models\Source;
use App\Services\DataValidationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function __construct(
        private readonly DataValidationService $validationService,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $projectIds = Project::where('user_id', $user->id)->pluck('id');

        $projects = Project::where('user_id', $user->id)
            ->with(['sources', 'builds' => fn ($q) => $q->orderByDesc('created_at')])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        $totalGenerations = Generation::whereIn('project_id', $projectIds)->count();

        $healthStats = $this->validationService->getHealthStats($projectIds->toArray());

        return Inertia::render('Dashboard/Index', [
            'projects' => $projects,
            'stats' => [
                'total_sources' => Source::whereIn('project_id', $projectIds)->count(),
                'total_builds' => Build::whereIn('project_id', $projectIds)->count(),
            ],
            'health' => [
                'valid_builds' => $healthStats['valid_builds'],
                'total_generations' => $totalGenerations,
                'success_rate' => $healthStats['success_rate'],
            ],
        ]);
    }
}
