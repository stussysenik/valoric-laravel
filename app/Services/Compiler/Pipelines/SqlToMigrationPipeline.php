<?php

declare(strict_types=1);

namespace App\Services\Compiler\Pipelines;

use App\Contracts\PipelineContract;
use App\Models\Source;
use App\Services\Compiler\BuildResult;

final class SqlToMigrationPipeline implements PipelineContract
{
    public static function name(): string
    {
        return 'sql-to-migration';
    }

    public static function description(): string
    {
        return 'Converts SQL DDL to Laravel migration files.';
    }

    public function execute(Source $source): BuildResult
    {
        $tables = $this->parse($source->content);
        $code = [];
        $fileCount = 0;

        foreach ($tables as $table) {
            $migrationCode = $this->generateMigration($table);
            $filename = $this->migrationFilename($table['name']);
            $code[$filename] = $migrationCode;
            $fileCount++;
        }

        return BuildResult::create([
            'code' => $code,
            'format' => 'php',
            'filename' => $fileCount === 1 ? array_key_first($code) : $fileCount.'_tables',
            'stats' => [
                'files' => $fileCount,
                'tables' => count($tables),
                'lines' => collect($code)->map(fn ($c) => substr_count($c, "\n"))->sum(),
            ],
        ]);
    }

    private function parse(string $sql): array
    {
        $tables = [];

        preg_match_all('/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?(\w+)`?\s*\((.+?)\)\s*(?:ENGINE|;|$)/is', $sql, $matches, PREG_SET_ORDER);

        foreach ($matches as $match) {
            $tableName = $match[1];
            $columnsDef = $match[2];

            $tables[] = [
                'name' => $tableName,
                'columns' => $this->parseColumns($columnsDef),
            ];
        }

        return $tables;
    }

    private function parseColumns(string $columnsDef): array
    {
        $columns = [];
        $lines = preg_split('/,(?![^(]*\))/', $columnsDef);

        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line)) {
                continue;
            }

            if (preg_match('/^(PRIMARY|UNIQUE|KEY|INDEX|FOREIGN|CONSTRAINT)\b/i', $line)) {
                continue;
            }

            if (preg_match('/^`?(\w+)`?\s+(\w+)(?:\(([^)]+)\))?(.*)$/i', $line, $colMatch)) {
                $name = $colMatch[1];
                $type = strtoupper($colMatch[2]);
                $size = $colMatch[3] ?? null;
                $modifiers = strtoupper($colMatch[4] ?? '');

                if ($name === 'id' && str_contains($modifiers, 'AUTO_INCREMENT')) {
                    continue;
                }

                $columns[] = [
                    'name' => $name,
                    'type' => $type,
                    'size' => $size,
                    'nullable' => ! str_contains($modifiers, 'NOT NULL'),
                    'default' => $this->extractDefault($modifiers),
                ];
            }
        }

        return $columns;
    }

    private function extractDefault(string $modifiers): ?string
    {
        if (preg_match("/DEFAULT\s+'([^']+)'/i", $modifiers, $match)) {
            return $match[1];
        }
        if (preg_match('/DEFAULT\s+(\S+)/i', $modifiers, $match)) {
            $val = strtoupper($match[1]);
            if ($val === 'NULL') {
                return null;
            }
            if ($val === 'CURRENT_TIMESTAMP') {
                return 'now';
            }

            return $match[1];
        }

        return null;
    }

    private function mapType(string $sqlType, ?string $size): string
    {
        $type = strtoupper($sqlType);

        return match (true) {
            $type === 'INT', $type === 'INTEGER' => 'integer',
            $type === 'BIGINT' => 'bigInteger',
            $type === 'SMALLINT' => 'smallInteger',
            $type === 'TINYINT' && $size === '1' => 'boolean',
            $type === 'TINYINT' => 'tinyInteger',
            $type === 'MEDIUMINT' => 'mediumInteger',
            $type === 'VARCHAR' => 'string',
            $type === 'TEXT' => 'text',
            $type === 'LONGTEXT' => 'longText',
            $type === 'MEDIUMTEXT' => 'mediumText',
            $type === 'BOOLEAN', $type === 'BOOL' => 'boolean',
            $type === 'TIMESTAMP', $type === 'DATETIME' => 'timestamp',
            $type === 'DATE' => 'date',
            $type === 'TIME' => 'time',
            $type === 'DECIMAL' => 'decimal',
            $type === 'FLOAT' => 'float',
            $type === 'DOUBLE' => 'double',
            $type === 'JSON', $type === 'JSONB' => 'json',
            $type === 'UUID' => 'uuid',
            default => 'string',
        };
    }

    private function renderDefault(string $default): string
    {
        if ($default === 'now') {
            return 'now()';
        }

        // Emit booleans and numbers as PHP literals, not quoted strings.
        if (in_array(strtolower($default), ['true', 'false'], true)) {
            return strtolower($default);
        }

        if (is_numeric($default)) {
            return $default;
        }

        return "'{$default}'";
    }

    private function generateMigration(array $table): string
    {
        $tableName = $table['name'];
        $className = 'Create'.str_replace(' ', '', ucwords(str_replace('_', ' ', $tableName))).'Table';
        $columns = [];

        foreach ($table['columns'] as $col) {
            $method = $this->mapType($col['type'], $col['size']);
            $line = "\$table->{$method}('{$col['name']}')";

            // 255 is Laravel's default string length — omit it for cleaner output.
            if ($method === 'string' && $col['size'] && $col['size'] !== '255') {
                $line = "\$table->{$method}('{$col['name']}', {$col['size']})";
            }
            if ($method === 'decimal' && $col['size']) {
                $parts = explode(',', $col['size']);
                $line = "\$table->{$method}('{$col['name']}', ".trim($parts[0]).', '.trim($parts[1]).')';
            }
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
        $snake = strtolower(preg_replace('/(?<!^)[A-Z]/', '_$0', $tableName));

        return "{$timestamp}_create_{$snake}_table.php";
    }
}
