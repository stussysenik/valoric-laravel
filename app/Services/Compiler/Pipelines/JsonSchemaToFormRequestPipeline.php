<?php

declare(strict_types=1);

namespace App\Services\Compiler\Pipelines;

use App\Contracts\PipelineContract;
use App\Models\Source;
use App\Services\Compiler\BuildResult;

final class JsonSchemaToFormRequestPipeline implements PipelineContract
{
    public static function name(): string
    {
        return 'json-schema-to-laravel';
    }

    public static function description(): string
    {
        return 'Generates Laravel Form Request classes from JSON Schema definitions.';
    }

    public function execute(Source $source): BuildResult
    {
        $schema = json_decode($source->content, true);

        if (! is_array($schema) || ! isset($schema['title'])) {
            return BuildResult::create([
                'code' => [
                    'invalid-schema.php' => '// Invalid JSON Schema: must be an object with a "title" property.',
                ],
                'format' => 'php',
                'filename' => 'invalid-schema',
                'stats' => ['files' => 0, 'tables' => 0, 'lines' => 0],
            ]);
        }

        $className = $this->className($schema['title']);

        if (! str_ends_with($className, 'Request')) {
            $className .= 'Request';
        }

        $rules = $this->generateRules($schema['properties'] ?? [], $schema['required'] ?? []);

        $filename = "app/Http/Requests/{$className}.php";
        $code = $this->generateFormRequest($className, $rules);

        return BuildResult::create([
            'code' => [$filename => $code],
            'format' => 'php',
            'filename' => "{$className}.php",
            'stats' => [
                'files' => 1,
                'tables' => 0,
                'lines' => substr_count($code, "\n"),
            ],
        ]);
    }

    private function className(string $title): string
    {
        return str_replace(' ', '', ucwords(str_replace(['-', '_'], ' ', $title)));
    }

    private function generateRules(array $properties, array $required): array
    {
        $rules = [];

        foreach ($properties as $name => $prop) {
            $fieldRules = [];

            if (in_array($name, $required)) {
                $fieldRules[] = 'required';
            } else {
                $fieldRules[] = 'nullable';
            }

            $type = $prop['type'] ?? 'string';
            $format = $prop['format'] ?? null;

            $fieldRules[] = match (true) {
                $type === 'integer' => 'integer',
                $type === 'number' => 'numeric',
                $type === 'boolean' => 'boolean',
                $type === 'array' => 'array',
                $format === 'email' => 'email',
                $format === 'date-time' => 'date',
                $format === 'date' => 'date',
                $format === 'uri' => 'url',
                default => 'string',
            };

            if (isset($prop['minLength'])) {
                $fieldRules[] = "min:{$prop['minLength']}";
            }
            if (isset($prop['maxLength'])) {
                $fieldRules[] = "max:{$prop['maxLength']}";
            }
            if (isset($prop['minimum'])) {
                $fieldRules[] = "min:{$prop['minimum']}";
            }
            if (isset($prop['maximum'])) {
                $fieldRules[] = "max:{$prop['maximum']}";
            }

            $rules[$name] = implode('|', $fieldRules);
        }

        return $rules;
    }

    private function generateFormRequest(string $className, array $rules): string
    {
        $rulesLines = '';
        foreach ($rules as $field => $ruleStr) {
            $rulesLines = $rulesLines."            '{$field}' => '{$ruleStr}',\n";
        }

        return <<<PHP
<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class {$className} extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
{$rulesLines}        ];
    }
}
PHP;
    }
}
