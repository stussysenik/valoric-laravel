<?php

use App\Models\Source;
use App\Services\Compiler\Compiler;

test('compiles SQL DDL to Laravel migration', function () {
    $source = Source::factory()->make([
        'type' => 'sql-ddl',
        'content' => 'CREATE TABLE posts (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(255) NOT NULL, body TEXT, created_at TIMESTAMP);',
    ]);

    $compiler = app(Compiler::class);
    $result = $compiler->compile($source);

    expect($result->code)->toHaveCount(1);
    $filename = array_key_first($result->code);
    expect($filename)->toMatch('/create_posts_table\.php$/');
    expect($result->code[$filename])->toContain('Schema::create');
    expect($result->code[$filename])->toContain("string('title', 255)");
    expect($result->code[$filename])->toContain("text('body')");
});

test('compilation is deterministic', function () {
    $source = Source::factory()->make([
        'type' => 'sql-ddl',
        'content' => 'CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL);',
    ]);

    $compiler = app(Compiler::class);
    $first = $compiler->compile($source);
    $second = $compiler->compile($source);

    expect($first->code)->toBe($second->code);
});

test('compiles multiple tables', function () {
    $source = Source::factory()->make([
        'type' => 'sql-ddl',
        'content' => 'CREATE TABLE posts (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(255)); CREATE TABLE comments (id INT AUTO_INCREMENT PRIMARY KEY, body TEXT);',
    ]);

    $compiler = app(Compiler::class);
    $result = $compiler->compile($source);

    expect($result->code)->toHaveCount(2);
    expect($result->stats['tables'])->toBe(2);
});
