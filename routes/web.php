<?php

use App\Http\Controllers\Auth\DemoLoginController;
use App\Http\Controllers\Auth\GitHubController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\BuildController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\SourceController;
use App\Models\Project;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/editor', fn () => Inertia::render('Editor/Index'))->name('editor');
Route::get('/marketplace', [MarketplaceController::class, 'index'])->name('marketplace.index');

/*
|--------------------------------------------------------------------------
| Authenticated Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/settings', fn () => Inertia::render('Settings/Index'))->name('settings');
    Route::get('/editor/{project}', fn (Project $project) => Inertia::render('Editor/Index', ['project' => $project->id]))->name('editor.project');

    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::get('/projects/create', [ProjectController::class, 'create'])->name('projects.create');
    Route::post('/projects', [ProjectController::class, 'store'])->name('projects.store');
    Route::get('/projects/{project}', [ProjectController::class, 'show'])->name('projects.show');
    Route::get('/projects/{project}/edit', [ProjectController::class, 'edit'])->name('projects.edit');
    Route::patch('/projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy'])->name('projects.destroy');

    Route::post('/projects/{project}/sources', [SourceController::class, 'store'])->name('sources.store');
    Route::get('/projects/{project}/sources/{source}', [SourceController::class, 'show'])->name('sources.show');
    Route::delete('/projects/{project}/sources/{source}', [SourceController::class, 'destroy'])->name('sources.destroy');

    Route::post('/projects/{project}/builds', [BuildController::class, 'store'])->name('builds.store');
    Route::get('/projects/{project}/builds/{build}', [BuildController::class, 'show'])->name('builds.show');
});

/*
|--------------------------------------------------------------------------
| Auth Routes
|--------------------------------------------------------------------------
*/
Route::get('/auth/github/redirect', [GitHubController::class, 'redirect'])->name('auth.github');
Route::get('/auth/github/callback', [GitHubController::class, 'callback']);
Route::post('/logout', LogoutController::class)->name('logout');

Route::get('/login', fn () => redirect()->route('auth.github'))->name('login');
Route::get('/demo/login', [DemoLoginController::class, '__invoke'])->name('demo.login');
