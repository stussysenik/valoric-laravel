<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

final class StoreSourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'string', 'in:sql-ddl,prisma,json-schema,openapi,graphql,text-prompt'],
            'name' => ['required', 'string', 'min:1', 'max:255'],
            'content' => ['required', 'string', 'min:10', 'max:50000'],
        ];
    }

    /**
     * Add content-type-specific validation after base rules pass.
     */
    protected function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $type = $this->input('type');
            $content = $this->input('content');

            $errors = match ($type) {
                'sql-ddl' => $this->validateSqlContent($content),
                'prisma' => $this->validatePrismaContent($content),
                'json-schema' => $this->validateJsonContent($content),
                default => [],
            };

            foreach ($errors as $error) {
                $validator->errors()->add('content', $error);
            }
        });
    }

    private function validateSqlContent(string $content): array
    {
        if (! preg_match('/CREATE\s+TABLE/i', $content)) {
            return ['SQL DDL must contain at least one CREATE TABLE statement.'];
        }

        return [];
    }

    private function validatePrismaContent(string $content): array
    {
        if (! preg_match('/model\s+\w+\s*\{/i', $content)) {
            return ['Prisma schema must contain at least one model definition.'];
        }

        return [];
    }

    private function validateJsonContent(string $content): array
    {
        $decoded = json_decode($content);
        if (json_last_error() !== JSON_ERROR_NONE) {
            return ['Invalid JSON: '.json_last_error_msg()];
        }
        if (! is_object($decoded)) {
            return ['JSON Schema must be an object with properties.'];
        }

        return [];
    }
}
