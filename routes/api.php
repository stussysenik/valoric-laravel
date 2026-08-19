<?php

use App\Http\Controllers\CompileController;
use App\Http\Controllers\GenerationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    Route::post('/generate', [GenerationController::class, 'store'])->name('api.generate');
});

// Public generation endpoint (works without auth for demo/landing page)
Route::middleware(['throttle:30,1'])->group(function () {
    Route::post('/generate', [GenerationController::class, 'store'])->name('api.generate.public');
});

// Stateless schema compile (no auth, no DB write — paste or drop a schema, get code back)
Route::middleware(['throttle:30,1'])->group(function () {
    Route::post('/compile', CompileController::class)->name('api.compile.public');
});
