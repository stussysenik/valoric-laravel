<?php

declare(strict_types=1);

namespace App\Providers;

use App\Services\CerebrasService;
use App\Services\Compiler\Compiler;
use App\Services\Compiler\Pipelines\JsonSchemaToFormRequestPipeline;
use App\Services\Compiler\Pipelines\PrismaToMigrationPipeline;
use App\Services\Compiler\Pipelines\SqlToMigrationPipeline;
use Illuminate\Support\ServiceProvider;

final class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(Compiler::class, function ($app) {
            $compiler = new Compiler;
            $compiler->register(new SqlToMigrationPipeline);
            $compiler->register(new PrismaToMigrationPipeline);
            $compiler->register(new JsonSchemaToFormRequestPipeline);

            return $compiler;
        });

        $this->app->singleton(CerebrasService::class);
    }

    public function boot(): void
    {
        //
    }
}
