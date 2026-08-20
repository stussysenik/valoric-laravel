<?php

declare(strict_types=1);

namespace App\Services\Compiler;

use App\Contracts\PipelineContract;
use App\Models\Source;
use InvalidArgumentException;

final class Compiler
{
    /** @var array<string, PipelineContract> */
    private array $pipelines = [];

    public function register(PipelineContract $pipeline): void
    {
        $this->pipelines[$pipeline::name()] = $pipeline;
    }

    public function hasPipelineFor(string $sourceType): bool
    {
        try {
            $this->resolvePipelineName($sourceType);

            return true;
        } catch (InvalidArgumentException) {
            return false;
        }
    }

    public function compile(Source $source, ?string $pipelineName = null): BuildResult
    {
        $name = $pipelineName ?? $this->resolvePipelineName($source->type->value);

        if (! isset($this->pipelines[$name])) {
            throw new InvalidArgumentException("Pipeline [{$name}] not found.");
        }

        return $this->pipelines[$name]->execute($source);
    }

    private function resolvePipelineName(string $sourceType): string
    {
        return match ($sourceType) {
            'sql-ddl' => 'sql-to-migration',
            'prisma' => 'prisma-to-laravel',
            'json-schema' => 'json-schema-to-laravel',
            default => throw new InvalidArgumentException("No pipeline for source type [{$sourceType}]."),
        };
    }
}
