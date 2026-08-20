<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Build;
use App\Models\Source;
use Illuminate\Support\Facades\File;

final class DataValidationService
{
    /**
     * Validate source content based on its type.
     * Returns array of error messages (empty = valid).
     */
    public function validateSource(Source $source): array
    {
        return match ($source->type->value) {
            'sql-ddl' => $this->validateSqlDdl($source->content),
            'prisma' => $this->validatePrisma($source->content),
            'json-schema' => $this->validateJsonSchema($source->content),
            default => [],
        };
    }

    private function validateSqlDdl(string $content): array
    {
        $errors = [];

        if (! preg_match('/CREATE\s+TABLE/i', $content)) {
            $errors[] = 'SQL DDL must contain at least one CREATE TABLE statement.';
        }

        // Check for unclosed parentheses in CREATE TABLE blocks
        preg_match_all('/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?\w+`?\s*\((.+)\)\s*(?:ENGINE|;|$)/is', $content, $matches);
        foreach ($matches[1] ?? [] as $columnsBlock) {
            $open = substr_count($columnsBlock, '(');
            $close = substr_count($columnsBlock, ')');
            if ($open !== $close) {
                $errors[] = "Mismatched parentheses in CREATE table block ({$open} open vs {$close} close).";
            }
        }

        return $errors;
    }

    private function validatePrisma(string $content): array
    {
        $errors = [];

        if (! preg_match('/model\s+\w+\s*\{/i', $content)) {
            $errors[] = 'Prisma schema must contain at least one model definition.';
        }

        // Check for datasource or generator block (warning only)
        if (! preg_match('/datasource\s+\w+\s*\{/i', $content)) {
            // Not an error — just missing optional block
        }

        return $errors;
    }

    private function validateJsonSchema(string $content): array
    {
        $errors = [];

        $decoded = json_decode($content);
        if (json_last_error() !== JSON_ERROR_NONE) {
            $errors[] = 'Invalid JSON: '.json_last_error_msg();

            return $errors;
        }

        if (! is_object($decoded) && ! is_array($decoded)) {
            $errors[] = 'JSON Schema must be an object.';
        }

        return $errors;
    }

    /**
     * Check if generated build code is syntactically valid PHP.
     */
    public function validateBuildPhp(Build $build): bool
    {
        $allValid = true;

        foreach ($build->code as $filename => $content) {
            if (! $this->isPhpValid($content)) {
                $allValid = false;
                break;
            }
        }

        return $allValid;
    }

    private function isPhpValid(string $code): bool
    {
        // Use php -l for syntax check
        $tempFile = tempnam(sys_get_temp_dir(), 'valoric_check_');
        File::put($tempFile, $code);

        $output = [];
        $returnCode = 0;
        exec('php -l '.escapeshellarg($tempFile).' 2>&1', $output, $returnCode);

        File::delete($tempFile);

        return $returnCode === 0;
    }

    /**
     * Get data health statistics for a user's projects.
     */
    public function getHealthStats(array $projectIds): array
    {
        if (empty($projectIds)) {
            return [
                'valid_builds' => 0,
                'total_generations' => 0,
                'success_rate' => 100,
            ];
        }

        $totalBuilds = Build::whereIn('project_id', $projectIds)->count();
        $totalSources = Source::whereIn('project_id', $projectIds)->count();

        // Orphaned sources (no builds)
        $orphanedSources = Source::whereIn('project_id', $projectIds)
            ->whereDoesntHave('project.builds', function ($q) {
                $q->whereColumn('builds.source_id', 'sources.id');
            })
            ->count();

        // Calculate success rate
        $successRate = $totalSources > 0
            ? round((($totalSources - $orphanedSources) / $totalSources) * 100)
            : 100;

        return [
            'valid_builds' => $totalBuilds,
            'total_sources' => $totalSources,
            'orphaned_sources' => $orphanedSources,
            'success_rate' => $successRate,
        ];
    }
}
