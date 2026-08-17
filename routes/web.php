<?php

use App\Http\Controllers\BuildController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GenerationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\SourceController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('dashboard'));

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/editor', fn () => \Inertia\Inertia::render('Editor/Index'))->name('editor');
    Route::get('/editor/{project}', fn (Project $project) => \Inertia\Inertia::render('Editor/Index', ['projectId' => $project->id]))->name('editor.project');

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

Route::get('/auth/github/redirect', [App\Http\Controllers\Auth\GitHubController::class, 'redirect'])->name('auth.github');
Route::get('/auth/github/callback', [App\Http\Controllers\Auth\GitHubController::class, 'callback']);
Route::post('/logout', App\Http\Controllers\Auth\LogoutController::class)->name('logout');

Route::get('/login', fn () => redirect()->route('auth.github'))->name('login');
