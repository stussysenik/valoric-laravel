<?php

use App\Models\Source;
use App\Services\Compiler\Compiler;

test('compiles json schema to a form request', function () {
    $source = Source::factory()->make([
        'type' => 'json-schema',
        'content' => json_encode([
            'title' => 'StorePost',
            'type' => 'object',
            'properties' => [
                'title' => ['type' => 'string', 'minLength' => 3],
                'email' => ['type' => 'string', 'format' => 'email'],
            ],
            'required' => ['title'],
        ]),
    ]);

    $result = app(Compiler::class)->compile($source);

    expect($result->code)->toHaveCount(1);
    $filename = array_key_first($result->code);
    expect($filename)->toBe('app/Http/Requests/StorePostRequest.php');

    $code = $result->code[$filename];
    expect($code)->toContain('class StorePostRequest extends FormRequest');
    expect($code)->toContain("'title' => 'required|string|min:3'");
    expect($code)->toContain("'email' => 'nullable|email'");
});

test('does not double the Request suffix when the title already ends with Request', function () {
    $source = Source::factory()->make([
        'type' => 'json-schema',
        'content' => json_encode([
            'title' => 'StorePostRequest',
            'type' => 'object',
            'properties' => ['name' => ['type' => 'string']],
            'required' => [],
        ]),
    ]);

    $result = app(Compiler::class)->compile($source);

    $filename = array_key_first($result->code);
    expect($filename)->toBe('app/Http/Requests/StorePostRequest.php');
    expect($result->code[$filename])->toContain('class StorePostRequest extends FormRequest');
});

test('returns a graceful build for invalid json schema', function () {
    $source = Source::factory()->make([
        'type' => 'json-schema',
        'content' => 'not valid json {',
    ]);

    $result = app(Compiler::class)->compile($source);

    expect($result->code)->toHaveCount(1);
    expect(array_values($result->code)[0])->toContain('Invalid JSON Schema');
});
