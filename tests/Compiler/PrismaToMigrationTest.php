<?php

use App\Models\Source;
use App\Services\Compiler\Compiler;

test('compiles a single-line prisma model to a migration', function () {
    $source = Source::factory()->make([
        'type' => 'prisma',
        'content' => 'model Post { title String }',
    ]);

    $result = app(Compiler::class)->compile($source);

    expect($result->code)->toHaveCount(1);
    $filename = array_key_first($result->code);
    expect($filename)->toMatch('/create_posts_table\.php$/');
    expect($result->code[$filename])->toContain("Schema::create('posts'");
    expect($result->code[$filename])->toContain("string('title')");
});

test('compiles a multi-line prisma model with defaults and relations', function () {
    $source = Source::factory()->make([
        'type' => 'prisma',
        'content' => <<<'PRISMA'
        model Category {
          id         Int      @id @default(autoincrement())
          name       String
          slug       String   @unique
          createdAt  DateTime @default(now())
          updatedAt  DateTime @updatedAt
          posts      Post[]
        }
        PRISMA,
    ]);

    $result = app(Compiler::class)->compile($source);

    expect($result->code)->toHaveCount(1);
    $code = array_values($result->code)[0];
    expect($code)->toContain("Schema::create('categories'");
    expect($code)->toContain("timestamp('created_at')")->toContain('->default(now())');
    expect($code)->not->toContain('updated_at');
    expect($code)->not->toContain("string('posts')");
});

test('compiles multiple prisma models into multiple migrations', function () {
    $source = Source::factory()->make([
        'type' => 'prisma',
        'content' => "model User {\n  id Int @id\n}\nmodel Comment {\n  id Int @id\n}",
    ]);

    $result = app(Compiler::class)->compile($source);

    expect($result->code)->toHaveCount(2);
    expect($result->stats['tables'])->toBe(2);
});

test('generated prisma migration passes php lint', function () {
    $source = Source::factory()->make([
        'type' => 'prisma',
        'content' => 'model Post { id Int @id @default(autoincrement()) title String @updatedAt userId Int }',
    ]);

    $result = app(Compiler::class)->compile($source);
    $code = array_values($result->code)[0];

    $tmp = tempnam(sys_get_temp_dir(), 'prisma_').'.php';
    file_put_contents($tmp, $code);

    exec('php -l '.escapeshellarg($tmp).' 2>&1', $output, $exitCode);

    unlink($tmp);

    expect($exitCode)->toBe(0);
});
