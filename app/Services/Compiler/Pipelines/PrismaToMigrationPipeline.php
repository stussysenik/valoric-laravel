<?php

declare(strict_types=1);

namespace App\Services\Compiler\Pipelines;

use App\Contracts\PipelineContract;
use App\Models\Source;
use App\Services\Compiler\BuildResult;

final class PrismaToMigrationPipeline implements PipelineContract
{
    private const SCALAR_TYPES = [
        'string', 'int', 'bigint', 'boolean', 'datetime',
        'float', 'decimal', 'json', 'text', 'bytes',
    ];

    public static function name(): string
    {
        return 'prisma-to-laravel';
    }

    public static function description(): string
    {
        return 'Converts Prisma schema definitions into Laravel migration files.';
    }

    public function execute(Source $source): BuildResult
    {
        $models = $this->parse($source->content);
        $code = [];
        $fileCount = 0;

        foreach ($models as $model) {
            $migrationCode = $this->generateMigration($model);
            $filename = $this->migrationFilename($model['name']);
            $code[$filename] = $migrationCode;
            $fileCount++;
        }

        return BuildResult::create([
            'code' => $code,
            'format' => 'php',
            'filename' => $fileCount === 1 ? array_key_first($code) : $fileCount.'_models',
            'stats' => [
                'files' => $fileCount,
                'tables' => count($models),
                'lines' => collect($code)->map(fn ($c) => substr_count($c, "\n"))->sum(),
            ],
        ]);
    }

    private function parse(string $schema): array
    {
        $models = [];

        preg_match_all('/model\s+(\w+)\s*\{(.+?)\}/s', $schema, $matches, PREG_SET_ORDER);

        foreach ($matches as $match) {
            $modelName = $match[1];
            $body = $match[2];

            // Skip Prisma internal models
            if (str_starts_with($modelName, '_')) {
                continue;
            }

            $models[] = [
                'name' => $this->toSnakePlural($modelName),
                'columns' => $this->parseFields($body),
            ];
        }

        return $models;
    }

    private function parseFields(string $body): array
    {
        $columns = [];
        $lines = explode("\n", $body);

        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line) || str_starts_with($line, '//') || str_starts_with($line, '@@')) {
                continue;
            }

            // Skip relation definitions (@relation)
            if (str_contains($line, '@relation')) {
                continue;
            }

            if (preg_match('/^(\w+)\s+(\w+)(\??)\s*(.*)$/i', $line, $fieldMatch)) {
                $fieldName = $fieldMatch[1];
                $type = $fieldMatch[2];
                $nullable = $fieldMatch[3] === '?';
                $attributes = $fieldMatch[4] ?? '';

                // Skip relation fields — a capitalized type outside the scalar set is a model reference
                if (! in_array(strtolower($type), self::SCALAR_TYPES, true)) {
                    continue;
                }

                // Handle @id, @default, @updatedAt
                $isId = str_contains($attributes, '@id');
                $isUpdatedAt = str_contains($attributes, '@updatedAt');

                if ($isId) {
                    continue; // id() added automatically
                }
                if ($isUpdatedAt) {
                    continue; // timestamps() handles this
                }

                $columns[] = [
                    'name' => $this->mapFieldName($fieldName, $attributes),
                    'type' => $this->mapType($type),
                    'size' => null,
                    'nullable' => $nullable,
                    'default' => $this->extractDefault($attributes),
                ];
            }
        }

        return $columns;
    }

    private function mapFieldName(string $name, string $attributes): string
    {
        // Handle @map("original_name")
        if (preg_match('/@map\(["\'](\w+)["\']\)/', $attributes, $mapMatch)) {
            return $mapMatch[1];
        }

        // Handle foreign key: userId -> user_id
        if (preg_match('/^(\w+)Id$/', $name, $fkMatch)) {
            return $this->toSnakeCase($fkMatch[1]).'_id';
        }

        return $this->toSnakeCase($name);
    }

    private function mapType(string $prismaType): string
    {
        return match (strtolower($prismaType)) {
            'string', 'string()' => 'string',
            'int', 'int()' => 'integer',
            'bigint', 'bigint()' => 'bigInteger',
            'boolean', 'boolean()' => 'boolean',
            'datetime', 'datetime()' => 'timestamp',
            'float', 'float()' => 'float',
            'decimal', 'decimal()' => 'decimal',
            'text' => 'text',
            'json', 'json()' => 'json',
            default => 'string',
        };
    }

    private function extractDefault(string $attributes): ?string
    {
        // @default(value) — supports one level of nested parens (now(), autoincrement(), uuid(), cuid())
        if (preg_match('/@default\(((?:[^()]|\([^()]*\))*)\)/', $attributes, $match)) {
            $val = trim($match[1]);
            // Remove quotes
            $val = trim($val, '"\'');
            if ($val === 'now()') {
                return 'now';
            }
            if ($val === 'autoincrement()' || $val === 'uuid()') {
                return null;
            }

            return $val;
        }

        return null;
    }

    private function generateMigration(array $model): string
    {
        $tableName = $model['name'];
        $className = 'Create'.str_replace(' ', '', ucwords(str_replace('_', ' ', $tableName))).'Table';
        $columns = [];

        foreach ($model['columns'] as $col) {
            $method = $col['type'];
            $line = "\$table->{$method}('{$col['name']}')";

            if ($col['nullable']) {
                $line .= '->nullable()';
            }
            if ($col['default'] !== null) {
                $line .= "->default({$this->renderDefault($col['default'])})";
            }

            $columns[] = '            '.$line.';';
        }

        $columnsStr = implode("\n", $columns);

        return <<<PHP
<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('{$tableName}', function (Blueprint \$table) {
            \$table->id();
{$columnsStr}
            \$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('{$tableName}');
    }
};
PHP;
    }

    private function migrationFilename(string $tableName): string
    {
        $timestamp = now()->format('Y_m_d_His');

        return "{$timestamp}_create_{$tableName}_table.php";
    }

    private function toSnakeCase(string $input): string
    {
        return strtolower(preg_replace('/(?<!^)[A-Z]/', '_$0', $input));
    }

    private function toSnakePlural(string $modelName): string
    {
        $snake = $this->toSnakeCase($modelName);
        // Simple pluralization
        if (str_ends_with($snake, 'y')) {
            return substr($snake, 0, -1).'ies';
        }
        if (str_ends_with($snake, 's') || str_ends_with($snake, 'x') || str_ends_with($snake, 'ch')) {
            return $snake.'es';
        }

        return $snake.'s';
    }

    private function renderDefault(string $default): string
    {
        if ($default === 'now') {
            return 'now()';
        }

        if (in_array(strtolower($default), ['true', 'false'], true)) {
            return strtolower($default);
        }

        if (is_numeric($default)) {
            return $default;
        }

        return "'{$default}'";
    }
}
