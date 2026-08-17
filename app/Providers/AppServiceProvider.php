<?php

declare(strict_types=1);

namespace App\Providers;

use App\Services\Compiler\Compiler;
use App\Services\Compiler\Pipelines\SqlToMigrationPipeline;
use Illuminate\Support\ServiceProvider;

final class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(Compiler::class, function ($app) {
            $compiler = new Compiler();
            $compiler->register(new SqlToMigrationPipeline());
            return $compiler;
        });
    }

    public function boot(): void
    {
        //
    }
}
